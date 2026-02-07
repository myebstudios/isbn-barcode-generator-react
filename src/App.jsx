import { useState, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import './App.css'

function App() {
  const [isbn, setIsbn] = useState('')
  const [error, setError] = useState('')
  const barcodeRef = useRef(null)

  const generateBarcode = () => {
    setError('')
    const cleanIsbn = isbn.replace(/[-\s]/g, '').trim()
    
    if (!cleanIsbn) {
      setError('Please enter an ISBN number')
      return
    }

    let format = "EAN13"
    if (cleanIsbn.length === 10) {
      format = "CODE128" // Or "ISBN" if using a plugin, but EAN13 is for ISBN-13
    }

    try {
      JsBarcode(barcodeRef.current, cleanIsbn, {
        format: cleanIsbn.length === 13 ? "EAN13" : "ISBN",
        lineColor: "#000",
        width: 2,
        height: 100,
        displayValue: true
      })
    } catch (err) {
      setError('Invalid ISBN format. Ensure it has 10 or 13 digits.')
    }
  }

  const downloadBarcode = () => {
    const svg = barcodeRef.current
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement("canvas")
    const svgSize = svg.getBBox()
    canvas.width = svgSize.width
    canvas.height = svgSize.height
    const ctx = canvas.getContext("2d")
    const img = document.createElement("img")
    img.setAttribute("src", "data:image/svg+xml;base64," + btoa(svgData))
    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      const pngUrl = canvas.toDataURL("image/png")
      const downloadLink = document.createElement("a")
      downloadLink.href = pngUrl
      downloadLink.download = `isbn-${isbn}.png`
      document.body.appendChild(downloadLink)
      downloadLink.click()
      document.body.removeChild(downloadLink)
    }
  }

  return (
    <div className="container">
      <h1>ISBN Barcode Generator</h1>
      <p className="subtitle">Enter an ISBN-10 or ISBN-13 number below</p>
      
      <div className="input-group">
        <input 
          type="text" 
          value={isbn} 
          onChange={(e) => setIsbn(e.target.value)}
          placeholder="e.g. 978-3-16-148410-0"
        />
        <button onClick={generateBarcode}>Generate</button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="barcode-display">
        <svg ref={barcodeRef}></svg>
      </div>

      {isbn && !error && (
        <button className="download-btn" onClick={downloadBarcode}>
          Download PNG
        </button>
      )}
    </div>
  )
}

export default App
