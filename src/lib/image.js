// Shrinks an uploaded photo to a JPEG data URL small enough to keep in browser storage.
export function compressImage(file, maxSize = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file (JPG or PNG).'))
    if (file.size > 10 * 1024 * 1024) return reject(new Error('That photo is larger than 10 MB. Please choose a smaller one.'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That photo couldn't be read. Try another image.")) }
    img.src = url
  })
}
