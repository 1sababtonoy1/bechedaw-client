import { formatDate } from "@/lib/format"
import type { Order } from "@/lib/types"

// Built in the browser. The library is loaded only when someone asks for a
// receipt. Its fonts have no taka sign, so amounts are written as BDT.
export async function downloadReceipt(order: Order) {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a5" })
  const width = pdf.internal.pageSize.getWidth()
  const margin = 14
  const ink = "#1e1a5f"
  const muted = "#5a5786"
  const amount = `BDT ${order.amount.toLocaleString("en-IN")}`

  pdf.setFillColor(ink).rect(0, 0, width, 26, "F")
  pdf.setFont("helvetica", "bold").setFontSize(18).setTextColor("#ffffff")
  pdf.text("Bechedaw", margin, 16)
  pdf.setFontSize(11).setTextColor("#ffb703")
  pdf.text("Payment receipt", width - margin, 16, { align: "right" })

  let y = 38
  const row = (label: string, value: string) => {
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(muted)
    pdf.text(label, margin, y)
    pdf.setTextColor(ink)
    const lines = pdf.splitTextToSize(value, width - margin * 2 - 36)
    pdf.text(lines, margin + 36, y)
    y += 5 * lines.length + 2
  }

  const { shippingAddress: address } = order
  row("Order", order._id)
  if (order.payment) {
    row("Transaction", order.payment.transactionId)
    row("Paid on", formatDate(order.payment.paidAt ?? order.payment.createdAt))
    row("Method", "Card, through Stripe (test mode)")
  }
  row("Status", order.paymentStatus === "refunded" ? "Refunded" : "Paid")
  row("Buyer", address.fullName)
  row("Ship to", `${address.address}, ${address.city}`)
  row("Seller", order.seller?.businessName || order.seller?.name || "")

  y += 3
  pdf.setDrawColor("#d9dcf0").line(margin, y, width - margin, y)
  y += 8
  pdf.setFont("helvetica", "bold").setFontSize(11).setTextColor(ink)
  const title = pdf.splitTextToSize(
    order.listing.title,
    width - margin * 2 - 40
  )
  pdf.text(title, margin, y)
  pdf.text(amount, width - margin, y, { align: "right" })
  y += 5 * title.length + 4
  pdf.line(margin, y, width - margin, y)
  y += 9
  pdf.setFontSize(13).text("Total", margin, y)
  pdf.text(amount, width - margin, y, { align: "right" })

  pdf.save(`bechedaw-receipt-${order._id.slice(-8)}.pdf`)
}
