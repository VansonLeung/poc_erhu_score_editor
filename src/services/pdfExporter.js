import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export const exportScoreToPdf = async (element, metadata = {}) => {
  if (!element) throw new Error('Missing element to export')

  const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff' })
  const imgData = canvas.toDataURL('image/png')

  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height)
  const imgWidth = canvas.width * ratio
  const imgHeight = canvas.height * ratio
  const x = (pageWidth - imgWidth) / 2
  const y = 24

  pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight)
  pdf.save(`${metadata.title || 'erhu-score'}.pdf`)
}
