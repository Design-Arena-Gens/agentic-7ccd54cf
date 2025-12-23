'use client'

import { useState, useCallback } from 'react'
import * as XLSX from 'xlsx'

interface SheetData {
  [key: string]: any[][]
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [sheetData, setSheetData] = useState<SheetData>({})
  const [activeSheet, setActiveSheet] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)

  const processFile = useCallback((file: File) => {
    setError('')
    setFile(file)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })

        const sheets: SheetData = {}
        workbook.SheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
          sheets[sheetName] = jsonData as any[][]
        })

        setSheetData(sheets)
        setActiveSheet(workbook.SheetNames[0])
      } catch (err) {
        setError('Erreur lors de la lecture du fichier. Assurez-vous qu\'il s\'agit d\'un fichier Excel valide.')
        console.error(err)
      }
    }

    reader.onerror = () => {
      setError('Erreur lors de la lecture du fichier.')
    }

    reader.readAsBinaryString(file)
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      processFile(selectedFile)
    }
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) {
      processFile(droppedFile)
    }
  }

  const currentSheetData = activeSheet ? sheetData[activeSheet] : []
  const headers = currentSheetData[0] || []
  const rows = currentSheetData.slice(1) || []

  return (
    <div className="container">
      <div className="header">
        <h1>📊 Excel Viewer</h1>
        <p>Téléchargez votre fichier Excel pour le visualiser</p>
      </div>

      <div className="upload-card">
        <div
          className={`upload-zone ${isDragging ? 'dragover' : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput')?.click()}
        >
          <div className="upload-icon">📁</div>
          <h2>Glissez-déposez votre fichier Excel ici</h2>
          <p>ou cliquez pour sélectionner un fichier</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', color: '#999' }}>
            Formats supportés: .xlsx, .xls, .csv
          </p>
          <input
            id="fileInput"
            type="file"
            className="file-input"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
          />
        </div>

        {file && (
          <div className="file-info">
            <h3>✅ Fichier chargé</h3>
            <p><strong>Nom:</strong> {file.name}</p>
            <p><strong>Taille:</strong> {(file.size / 1024).toFixed(2)} KB</p>
            <p><strong>Feuilles:</strong> {Object.keys(sheetData).length}</p>
          </div>
        )}

        {error && (
          <div className="error">
            ⚠️ {error}
          </div>
        )}
      </div>

      {Object.keys(sheetData).length > 0 && (
        <div className="data-card">
          <h2>Données du fichier</h2>

          {Object.keys(sheetData).length > 1 && (
            <div className="sheet-selector">
              {Object.keys(sheetData).map((sheetName) => (
                <button
                  key={sheetName}
                  className={`sheet-btn ${activeSheet === sheetName ? 'active' : ''}`}
                  onClick={() => setActiveSheet(sheetName)}
                >
                  {sheetName}
                </button>
              ))}
            </div>
          )}

          <div className="table-container">
            <table className="excel-table">
              <thead>
                <tr>
                  {headers.map((header: any, index: number) => (
                    <th key={index}>{header || `Colonne ${index + 1}`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row: any[], rowIndex: number) => (
                  <tr key={rowIndex}>
                    {headers.map((_: any, colIndex: number) => (
                      <td key={colIndex}>
                        {row[colIndex] !== undefined && row[colIndex] !== null
                          ? String(row[colIndex])
                          : ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.length === 0 && (
            <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
              Cette feuille est vide
            </p>
          )}
        </div>
      )}
    </div>
  )
}
