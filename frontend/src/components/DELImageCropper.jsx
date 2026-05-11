import Cropper from "react-easy-crop"
import { useState } from "react"

function ImageCropper({ image, onCropDone }) {

  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  return (

    <div style={{ height: 300 }}>

      <Cropper
        image={image}
        crop={crop}
        zoom={zoom}
        aspect={1}
        onCropChange={setCrop}
        onZoomChange={setZoom}
      />

    </div>

  )

}

export default ImageCropper