import {
  Camera as CameraIcon,
  ImageUp,
  LoaderCircle,
  RefreshCcw,
  ScanSearch,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  Camera as NativeCamera,
  CameraResultType,
  CameraSource,
} from '@capacitor/camera'
import { useEffect, useRef, useState } from 'react'
import { isNativeApp } from '../services/runtime'

const MAX_DIMENSION = 1280
const JPEG_QUALITY = 0.8

function stopStream(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi."))
    image.src = dataUrl
  })
}

async function compressImage(dataUrl) {
  const image = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height))

  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')
  if (!context) {
    return dataUrl
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi."))
    reader.readAsDataURL(file)
  })
}

export function CameraCapture({ images, onImagesChange, maxImages = 5 }) {
  const videoRef = useRef(null)
  const fileInputRef = useRef(null)
  const streamRef = useRef(null)

  const [cameraOpen, setCameraOpen] = useState(false)
  const [error, setError] = useState('')
  const [nativeLoading, setNativeLoading] = useState(false)

  const imageCount = images.length
  const hasReachedLimit = imageCount >= maxImages
  const primaryImage = images[0] ?? ''

  useEffect(() => {
    return () => {
      stopStream(streamRef.current)
    }
  }, [])

  // Video element mounts only after cameraOpen becomes true, so attach the stream here.
  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !streamRef.current) {
      return
    }

    const videoEl = videoRef.current
    videoEl.srcObject = streamRef.current
    videoEl.play().catch(() => {
      setError("Kamera tasvirini ishga tushirib bo'lmadi.")
    })
  }, [cameraOpen])

  function applyImages(nextImages) {
    onImagesChange(nextImages.slice(0, maxImages))
  }

  function isCancelError(message) {
    const normalized = String(message || '').toLowerCase()
    return normalized.includes('cancel') || normalized.includes('canceled') || normalized.includes('user cancelled')
  }

  async function handleNativeCapture(source) {
    if (hasReachedLimit) {
      setError(`Bir martada ${maxImages} tagacha rasm yuklash mumkin.`)
      return
    }

    setNativeLoading(true)
    setError('')

    try {
      const photo = await NativeCamera.getPhoto({
        quality: 84,
        allowEditing: false,
        correctOrientation: true,
        resultType: CameraResultType.DataUrl,
        source,
      })

      const dataUrl =
        photo.dataUrl ||
        (photo.base64String ? `data:image/${photo.format || 'jpeg'};base64,${photo.base64String}` : '')

      if (!dataUrl) {
        throw new Error("Rasmni olishning imkoni bo'lmadi.")
      }

      const compressed = await compressImage(dataUrl)
      applyImages([...images, compressed])
    } catch (nativeError) {
      if (!isCancelError(nativeError?.message)) {
        setError("Rasmni olish yoki yuklashda xatolik yuz berdi. Qayta urinib ko'ring.")
      }
    } finally {
      setNativeLoading(false)
    }
  }

  async function handleStartCamera() {
    if (isNativeApp) {
      await handleNativeCapture(CameraSource.Camera)
      return
    }

    if (hasReachedLimit) {
      setError(`Bir martada ${maxImages} tagacha rasm yuklash mumkin.`)
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Brauzer kamerani qo'llab-quvvatlamaydi. Fayl yuklashdan foydalaning.")
      return
    }

    try {
      stopStream(streamRef.current)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
        },
        audio: false,
      })

      streamRef.current = stream
      setCameraOpen(true)
      setError('')
    } catch {
      setError('Kameraga ruxsat berilmadi yoki qurilma kamerasi topilmadi.')
    }
  }

  function handleStopCamera() {
    setCameraOpen(false)
    stopStream(streamRef.current)
    streamRef.current = null
  }

  async function handleCapture() {
    const videoEl = videoRef.current
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) {
      setError("Kamera hali tayyor emas. Bir soniya kutib qayta urinib ko'ring.")
      return
    }

    if (hasReachedLimit) {
      setError(`Bir martada ${maxImages} tagacha rasm yuklash mumkin.`)
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = videoEl.videoWidth
    canvas.height = videoEl.videoHeight

    const context = canvas.getContext('2d')
    if (!context) {
      setError("Kadrni saqlab bo'lmadi.")
      return
    }

    context.drawImage(videoEl, 0, 0)
    const compressed = await compressImage(canvas.toDataURL('image/jpeg', 0.88))
    applyImages([...images, compressed])
    setError('')
    handleStopCamera()
  }

  async function handleFileChange(event) {
    const fileList = Array.from(event.target.files || [])
    const remainingSlots = maxImages - images.length

    if (!fileList.length) {
      event.target.value = ''
      return
    }

    if (remainingSlots <= 0) {
      setError(`Bir martada ${maxImages} tagacha rasm yuklash mumkin.`)
      event.target.value = ''
      return
    }

    try {
      const acceptedFiles = fileList.slice(0, remainingSlots)
      const nextImages = await Promise.all(
        acceptedFiles.map(async (file) => compressImage(await readFile(file))),
      )

      applyImages([...images, ...nextImages])

      if (fileList.length > remainingSlots) {
        setError(`Faqat ${maxImages} ta rasm saqlandi. Qolganlari o'tkazib yuborildi.`)
      } else {
        setError('')
      }
    } catch (fileError) {
      setError(fileError.message)
    } finally {
      event.target.value = ''
    }
  }

  function handleRemoveImage(index) {
    applyImages(images.filter((_item, itemIndex) => itemIndex !== index))
    setError('')
  }

  function handleReset() {
    applyImages([])
    setError('')
    handleStopCamera()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <button
            type="button"
            onClick={handleStartCamera}
            className="button-accent flex-1 sm:flex-none"
            disabled={nativeLoading || hasReachedLimit}
          >
            {nativeLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CameraIcon className="h-4 w-4" />}
            {isNativeApp ? 'Kamera' : 'Kamerani yoqish'}
          </button>
          <button
            type="button"
            onClick={() =>
              isNativeApp
                ? handleNativeCapture(CameraSource.Photos)
                : fileInputRef.current?.click()
            }
            className="button-secondary flex-1 sm:flex-none"
            disabled={nativeLoading || hasReachedLimit}
          >
            <ImageUp className="h-4 w-4" />
            {isNativeApp ? 'Galeriya' : 'Fayl tanlash'}
          </button>
          {imageCount ? (
            <button type="button" onClick={handleReset} className="button-secondary px-3" aria-label="Tozalash">
              <RefreshCcw className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <span className="badge tabular-nums">
          {imageCount} / {maxImages} rasm
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {error ? <div className="alert-error">{error}</div> : null}
      {nativeLoading ? <div className="alert-info">Rasm tayyorlanmoqda...</div> : null}

      {cameraOpen ? (
        <div className="card-muted space-y-3 p-3">
          <div className="relative overflow-hidden rounded-xl border border-line bg-ink">
            <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-10 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
                Jonli kamera
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={handleStopCamera} className="button-secondary bg-white/95 py-2 text-xs">
                  <XCircle className="h-3.5 w-3.5" />
                  Bekor
                </button>
                <button type="button" onClick={handleCapture} className="button-accent py-2 text-xs">
                  <ScanSearch className="h-3.5 w-3.5" />
                  Rasm olish
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-ink-muted">
            Bargni kadr markaziga keltiring va yetarli tabiiy yorug'likda suratga oling.
          </p>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-dashed border-line-strong bg-stone">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt="Tanlangan barg rasmi"
            className="aspect-[4/3] w-full bg-stone object-cover"
          />
        ) : (
          <button
            type="button"
            onClick={() =>
              isNativeApp
                ? handleNativeCapture(CameraSource.Photos)
                : fileInputRef.current?.click()
            }
            className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 p-6 text-center transition hover:bg-stone"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface text-accent shadow-subtle">
              <ScanSearch className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-base font-semibold text-ink">
                Barg rasmini yuklang yoki suratga oling
              </p>
              <p className="mx-auto max-w-sm text-xs leading-5 text-ink-muted">
                Bir martada {maxImages} tagacha rasm (JPEG, PNG, WEBP). Har bir rasm avtomatik siqiladi.
              </p>
            </div>
          </button>
        )}
      </div>

      {images.length > 1 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <div key={`${image.slice(0, 48)}-${index}`} className="overflow-hidden rounded-xl border border-line bg-surface">
              <img src={image} alt={`Tanlangan rasm ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-xs font-medium text-ink-secondary">Rasm {index + 1}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  aria-label={`Rasm ${index + 1} ni olib tashlash`}
                  className="rounded-lg p-1 text-ink-muted transition hover:bg-[#FBEFEF] hover:text-[#A62C2B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : images.length === 1 ? (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <span className="text-xs font-medium text-ink-secondary">Rasm 1 tayyor</span>
          <button
            type="button"
            onClick={() => handleRemoveImage(0)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A62C2B] hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Olib tashlash
          </button>
        </div>
      ) : null}
    </div>
  )
}
