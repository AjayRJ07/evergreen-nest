import { useState, useEffect, useContext } from "react"
import { apiRequest } from "../../services/api"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import { AlertContext } from "../../context/AlertContext"
import { API_URL } from "../../services/api"

import "../../styles/admin-generate-report.css"

function GenerateReport() {

  const { showError, showSuccess } = useContext(AlertContext)

  const [tab, setTab] = useState("system")

  const [systemReport, setSystemReport] = useState(null)
  const [userReport, setUserReport] = useState(null)
  const [users, setUsers] = useState([])

  const [ordersReport, setOrdersReport] = useState([])
  const [stockReport, setStockReport] = useState([])

  const [analysisReport, setAnalysisReport] = useState([])
  const [analysisUser, setAnalysisUser] = useState("all")
  const [selectedUserInfo, setSelectedUserInfo] = useState(null)

  const [selectedUser, setSelectedUser] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {

    const res = await apiRequest("/admin/users")

    if (!res.error) {
      setUsers(res)
    }

  }

  const exportPDF = async () => {

    const element = document.getElementById("report-content")

    const canvas = await html2canvas(element, {
      scale: window.devicePixelRatio * 2,
      useCORS: true,
      backgroundColor: "#ffffff"
    })

    const pdf = new jsPDF("p", "mm", "a4")

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    const margin = 10
    const usableWidth = pageWidth - margin * 2
    const usableHeight = pageHeight - 40   // leave space for header + footer

    const imgWidth = usableWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    const imgData = canvas.toDataURL("image/png")

    let renderedHeight = 0
    let page = 1


    while (renderedHeight < imgHeight) {

      if (page > 1) pdf.addPage()
      
      const remainingHeight = imgHeight - renderedHeight

      const pageImageHeight = Math.min(usableHeight, remainingHeight)

      const sourceY = (renderedHeight * canvas.height) / imgHeight

      const sourceHeight = (pageImageHeight * canvas.height) / imgHeight

      const pageCanvas = document.createElement("canvas")
      const pageCtx = pageCanvas.getContext("2d")

      pageCanvas.width = canvas.width
      pageCanvas.height = sourceHeight

      pageCtx.drawImage(
        canvas,
        0,
        sourceY,
        canvas.width,
        sourceHeight,
        0,
        0,
        canvas.width,
        sourceHeight
      )

      const pageImgData = pageCanvas.toDataURL("image/png")

      pdf.addImage(
        pageImgData,
        "PNG",
        margin,
        25,
        imgWidth,
        pageImageHeight
      )

      renderedHeight += pageImageHeight
      page++



    }


    /* FOOTER PAGE NUMBERS */

    const pageCount = pdf.internal.getNumberOfPages()

    for (let i = 1; i <= pageCount; i++) {

      pdf.setPage(i)

      pdf.setFontSize(9)

      pdf.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 35,
        pageHeight - 10
      )

    }

    pdf.save("Evergreen_Nest_Report.pdf")

    showSuccess("PDF exported successfully!")

  }

  const exportPDFwithoutCSS = async () => {

    const pdf = new jsPDF("p", "mm", "a4")

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    const margin = 12
    const usableWidth = pageWidth - margin * 2

    let yPosition = 25

    /* HEADER */

    pdf.setFontSize(18)
    pdf.text("Evergreen Nest Report", margin, 12)

    pdf.setFontSize(10)
    pdf.text(`Downloaded: ${new Date().toLocaleString()}`, margin, 18)

    const sections = document.querySelectorAll(
      "#report-content > .report-section"
    )

    let isFirst = true

    for (let section of sections) {

      const canvas = await html2canvas(section, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff"
      })

      const imgData = canvas.toDataURL("image/png")
      const imgHeight = (canvas.height * usableWidth) / canvas.width

      /* PAGE BREAK CHECK */

      if (!isFirst && yPosition + imgHeight > pageHeight - 15) {
        pdf.addPage()
        yPosition = 20
      }

      pdf.addImage(
        imgData,
        "PNG",
        margin,
        yPosition,
        usableWidth,
        imgHeight
      )

      yPosition += imgHeight + 10
      isFirst = false
    }

    /* FOOTER PAGE NUMBERS */

    const pageCount = pdf.internal.getNumberOfPages()

    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i)

      pdf.setFontSize(9)
      pdf.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 35,
        pageHeight - 10
      )
    }

    pdf.save("Evergreen_Nest_Report.pdf")

    showSuccess("PDF exported successfully!")
  }



  const loadSystemReport = async () => {

    const res = await apiRequest("/admin/report/system")

    if (!res.error) {
      setSystemReport(res)
      showSuccess("System report generated")
    }

  }

  const loadUserReport = async () => {

    if (!selectedUser) return

    const res = await apiRequest(`/admin/report/user/${selectedUser}`)

    if (!res.error) {

      setUserReport(res)

      const user = users.find(u => u.id === Number(selectedUser))

      showSuccess(`Report for ${user?.name || "User"} generated`)

    }

  }

  const loadOrdersReport = async () => {

    if (!startDate || !endDate) {
      showError("Select start and end date")
      return
    }

    const res = await apiRequest(`/admin/report/orders?start=${startDate}&end=${endDate}`)

    if (!res.error) {
      setOrdersReport(res)
      showSuccess("Orders report generated")
    }

  }

  const loadStockReport = async () => {

    const res = await apiRequest("/admin/report/stock")

    if (!res.error) {
      setStockReport(res)
      showSuccess("Stock report generated")
    }

  }
  const loadAnalysisReport = async () => {

    let url = "/predictions/all"

    if (analysisUser !== "all") {
      url += `?user=${analysisUser}`
    }

    const res = await apiRequest(url)

    if (!res.error) {

      setAnalysisReport(res)

      // store selected user info for header section
      if (analysisUser !== "all" && res.length > 0) {

        setSelectedUserInfo({
          name: res[0].username,
          email: res[0].user_email,
          id: res[0].user_id
        })
        showSuccess(`Plant analysis report for user : ${res[0].username} generated`)

      } else {

        setSelectedUserInfo(null)

        showSuccess("Plant analysis report generated")

      }



    }

  }

  function formatTimestamp(ts) {

    const date = new Date(ts)

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })

  }

  return (
    <>
      <div className="page-background admin-bg"></div>

      <div className="page-wrapper">

        <div className="admin-reports-page">

          <div className="report-layout">

            {/* ================= LEFT PANEL ================= */}

            <div className="report-selector">

              <h3 className="report-selector-title">
                Select Report Type
              </h3>

              <div
                className={`report-tile ${tab === "system" ? "active" : ""}`}
                onClick={() => setTab("system")}
              >
                System Report
              </div>

              <div
                className={`report-tile ${tab === "user" ? "active" : ""}`}
                onClick={() => setTab("user")}
              >
                User Report
              </div>

              <div
                className={`report-tile ${tab === "orders" ? "active" : ""}`}
                onClick={() => setTab("orders")}
              >
                Orders Report
              </div>

              <div
                className={`report-tile ${tab === "stock" ? "active" : ""}`}
                onClick={() => setTab("stock")}
              >
                Stock Report
              </div>

              <div
                className={`report-tile ${tab === "analysis" ? "active" : ""}`}
                onClick={() => setTab("analysis")}
              >
                Plant Analysis Report
              </div>

            </div>


            {/* ================= RIGHT PANEL ================= */}

            <div className="report-display">

              <h2 className="report-title">
                Evergreen Nest Reports
              </h2>


              {/* ================= TOOLBAR ================= */}

              <div className="report-toolbar">

                {tab === "system" && (
                  <button className="report-btn" onClick={loadSystemReport}>
                    Generate System Report
                  </button>
                )}

                {tab === "user" && (
                  <>
                    <select
                      className="report-select"
                      value={selectedUser}
                      onChange={(e) => setSelectedUser(e.target.value)}
                    >
                      <option value="">Select User</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>

                    <button className="report-btn" onClick={loadUserReport}>
                      Generate User Report
                    </button>
                  </>
                )}

                {tab === "orders" && (
                  <>
                    <input
                      type="date"
                      className="report-input"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />

                    <input
                      type="date"
                      className="report-input"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />

                    <button className="report-btn" onClick={loadOrdersReport}>
                      Generate Orders Report
                    </button>
                  </>
                )}

                {tab === "stock" && (
                  <button className="report-btn" onClick={loadStockReport}>
                    Generate Stock Report
                  </button>
                )}

                {tab === "analysis" && (
                  <>
                    <select
                      className="report-select"
                      value={analysisUser}
                      onChange={(e) => setAnalysisUser(e.target.value)}
                    >
                      <option value="all">All Users</option>

                      {users.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>

                    <button className="report-btn" onClick={loadAnalysisReport}>
                      Generate Analysis Report
                    </button>
                  </>
                )}

                <button
                  className="report-download"
                  onClick={exportPDF}
                >
                  Export PDF(with graphics)
                </button>

                <button
                  className="report-download"
                  onClick={exportPDFwithoutCSS}
                >
                  Export PDF(without graphics)
                </button>

              </div>


              {/* ================= SCROLLABLE CONTENT ================= */}

              <div className="report-content-wrapper">

                <div id="report-content" className="report-content">

                  <div className="report-header">
                    <h3>Evergreen Nest Report</h3>
                    <p>Generated: {new Date().toLocaleString()}</p>
                  </div>


                  {/* ================= SYSTEM REPORT ================= */}

                  {tab === "system" && systemReport && (

                    <div className="report-section">

                      <h3>System Summary</h3>

                      <table className="report-table">

                        <thead>
                          <tr>
                            <th>Total Users</th>
                            <th>Total Orders</th>
                            <th>Orders - Processing</th>
                            <th>Orders - Completed</th>
                            <th>Orders - Cancelled</th>
                            <th>Total Revenue</th>
                          </tr>
                        </thead>

                        <tbody>
                          <tr>
                            <td>{systemReport.total_users}</td>
                            <td>{systemReport.total_orders}</td>
                            <td>{systemReport.processing}</td>
                            <td>{systemReport.completed}</td>
                            <td>{systemReport.cancelled}</td>
                            <td>₹{systemReport.revenue}</td>
                          </tr>
                        </tbody>

                      </table>


                      <h3>Top Selling Plants</h3>

                      <table className="report-table">

                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>Plant</th>
                            <th>Units Sold</th>
                            <th>Unit Stock</th>
                          </tr>
                        </thead>

                        <tbody>

                          {systemReport.top_plants.map((plant, i) => (

                            <tr key={i}>

                              <td>
                                <img
                                  src={`${API_URL}/uploads/${plant.image_url}`}
                                  className="report-plant-img"
                                />
                              </td>

                              <td>{plant.name}</td>

                              <td>{plant.sold}</td>

                              <td>
                                <span
                                  className={`plant-stock ${plant.stock === 0 ? "out" : plant.stock <= 5 ? "low" : "in"}`}
                                >
                                  {plant.stock}
                                </span>
                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                  )}


                  {/* ================= USER REPORT ================= */}

                  {tab === "user" && userReport && (

                    <div className="report-section">

                      <h3>User Information</h3>

                      <p><strong>Name:</strong> {userReport.user.name}</p>
                      <p><strong>Email:</strong> {userReport.user.email}</p>

                      <h3>User Orders</h3>

                      <table className="report-table">

                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>

                        <tbody>

                          {userReport.orders.map(order => (

                            <tr key={order.order_id}>

                              <td>{order.order_id}</td>

                              <td>

                                {order.items.map((item, i) => (

                                  <div key={i} className="report-item-tile">

                                    <img
                                      src={`${API_URL}/uploads/${item.image}`}
                                      className="report-item-img"
                                    />

                                    <div>
                                      <div>{item.plant}</div>
                                      <div>Qty: {item.quantity}</div>
                                    </div>

                                  </div>

                                ))}

                              </td>

                              <td>₹{order.total}</td>

                              <td>
                                <span className={`status-badge status-${order.status}`}>
                                  {order.status}
                                </span>
                              </td>

                              <td>{formatTimestamp(order.date)}</td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                      <h3>
                        Revenue Generated: ₹
                        {userReport.orders
                          .filter(o => o.status === "completed")
                          .reduce((sum, o) => sum + o.total, 0)}
                      </h3>

                    </div>

                  )}


                  {/* ================= ORDERS REPORT ================= */}

                  {tab === "orders" && ordersReport.length > 0 && (

                    <table className="report-table report-section">

                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>User</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>

                      <tbody>

                        {ordersReport.map(order => (

                          <tr key={order.order_id}>

                            <td>{order.order_id}</td>
                            <td>{order.user}</td>

                            <td>

                              {order.items.map((item, i) => (

                                <div key={i} className="report-item-tile">

                                  <img
                                    src={`${API_URL}/uploads/${item.image}`}
                                    className="report-item-img"
                                  />

                                  <div>
                                    <div>{item.plant}</div>
                                    <div>Qty: {item.quantity}</div>
                                  </div>

                                </div>

                              ))}

                            </td>

                            <td>₹{order.total_amount}</td>

                            <td>
                              <span className={`status-badge status-${order.status}`}>
                                {order.status}
                              </span>
                            </td>

                            <td>{formatTimestamp(order.created_at)}</td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  )}


                  {/* ================= STOCK REPORT ================= */}

                  {tab === "stock" && stockReport.length > 0 && (

                    <table className="report-table report-section">

                      <thead>
                        <tr>
                          <th>Image</th>
                          <th>Plant</th>
                          <th>Category</th>
                          <th>Stock</th>
                        </tr>
                      </thead>

                      <tbody>

                        {stockReport.map((plant, i) => (

                          <tr key={i}>

                            <td>
                              <img
                                src={`${API_URL}/uploads/${plant.image_url}`}
                                className="report-plant-img"
                              />
                            </td>

                            <td>{plant.name}</td>
                            <td>{plant.category}</td>

                            <td>
                              <span
                                className={plant.stock === 0 ? "stock-badge out" : plant.stock <= 5 ? "stock-badge low" : "stock-badge in"}
                              >
                                {plant.stock}
                              </span>
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  )}


                  {/* ================= ANALYSIS REPORT ================= */}

                  {tab === "analysis" && analysisReport.length > 0 && (

                    <div className="report-section">

                      {selectedUserInfo && (
                        <>
                          <h3>User Information</h3>
                          <p><strong>User ID:</strong> {selectedUserInfo.id}</p>
                          <p><strong>Name:</strong> {selectedUserInfo.name}</p>
                          <p><strong>Email:</strong> {selectedUserInfo.email}</p>
                        </>
                      )}

                      <h3>Plant Analysis Report</h3>

                      <table className="report-table">

                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>UserID</th>
                            <th>Username</th>
                            <th>Disease</th>
                            <th>Status</th>
                            <th>Confidence</th>
                            <th>Date</th>
                          </tr>
                        </thead>

                        <tbody>

                          {analysisReport.map(a => (

                            <tr key={a.id}>

                              <td>
                                <img
                                  src={`${API_URL}/${a.image_path}`}
                                  className="report-plant-img"
                                />
                              </td>

                              <td>{a.user_id}</td>
                              <td>{a.username}</td>
                              <td>{a.predicted_disease}</td>

                              <td>
                                <span className={`status-badge status-${a.status.toLowerCase()}`}>
                                  {a.status}
                                </span>
                              </td>

                              <td style={{
                                color:
                                  a.confidence < 50
                                    ? "#ff4a4a"
                                    : a.confidence < 75
                                      ? "#ffa916"
                                      : "#45ff73"
                              }}>{a.confidence}%</td>

                              <td>{formatTimestamp(a.created_at)}</td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                  )}

                </div>

              </div>

            </div>

          </div>

        </div>
      </div>
    </>

  )
}

export default GenerateReport