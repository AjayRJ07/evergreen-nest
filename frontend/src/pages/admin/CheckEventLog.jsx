import { useState, useEffect } from "react"
import { apiRequest } from "../../services/api"

import "../../styles/eventlog.css"

function CheckEventLog() {

  const [logs, setLogs] = useState([])
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [sortOrder, setSortOrder] = useState("desc")

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async () => {


    const res = await apiRequest("/admin/event-logs")

    if (!res.error) {
      setLogs(res)
    }


  }

  const filteredLogs = logs
    .filter((log) => {

      const rowString = Object.values(log)
        .join(" ")
        .toLowerCase()

      const matchesSearch = rowString.includes(search.toLowerCase())

      const matchesRole =
        roleFilter === "all" || log.role === roleFilter

      return matchesSearch && matchesRole
    })
    .sort((a, b) => {

      const dateA = new Date(a.timestamp || 0)
      const dateB = new Date(b.timestamp || 0)

      return sortOrder === "desc"
        ? dateB - dateA
        : dateA - dateB
    })

  useEffect(() => {

    fetchLogs()

    const interval = setInterval(() => {
      fetchLogs()
    }, 10000) // refresh every 10 seconds

    return () => clearInterval(interval)

  }, [])

  return (

    <>
      <div className="page-background admin-bg"></div>

      <div className="page-wrapper">

        <div className="admin-eventlog-page">

          <div className="admin-eventlog-glass">

            <div className="admin-eventlog-main">

              <h2 className="admin-eventlog-title">
                System Event Logs
              </h2>


              <div className="admin-eventlog-controls">

                <input
                  className="admin-eventlog-search"
                  placeholder="Search logs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  className="admin-eventlog-filter"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>

              </div>


              <div className="admin-eventlog-table-wrapper">

                <table className="admin-eventlog-table">

                  <thead>

                    <tr>

                      <th>
                        Timestamp

                        <select
                          className="admin-eventlog-filter"
                          value={sortOrder}
                          onChange={(e) => setSortOrder(e.target.value)}
                        >
                          <option value="desc">Newest First</option>
                          <option value="asc">Oldest First</option>
                        </select>

                      </th>

                      <th>User Email</th>
                      <th>Role</th>
                      <th>Action</th>
                      <th>Details</th>

                    </tr>

                  </thead>

                  <tbody>

                    {filteredLogs.map((log, index) => {

                      const logColors = {
                        REGISTER: { background: "rgba(33,150,243,0.15)", color: "#4cafff" },
                        LOGIN: { background: "rgba(5, 87, 8, 0.15)", color: "#ebe843" },

                        PLANT_ADDED: { background: "rgba(54, 244, 54, 0.15)", color: "#58f587" },
                        PLANT_UPDATED: { background: "rgba(255,152,0,0.15)", color: "#ffb74d" },
                        PLANT_DELETED: { background: "rgba(255, 79, 67, 0.15)", color: "#ff7e7e" },

                        USER_DISABLED: { background: "rgba(255, 79, 67, 0.15)", color: "#ff7e7e" },
                        USER_ENABLED: { background: "rgba(54, 216, 244, 0.15)", color: "#5ffff7" },
                        PASSWORD_CHANGE: { background: "rgba(54, 82, 244, 0.15)", color: "#838af5" },

                        ORDER_CREATED: { background: "rgba(146, 244, 54, 0.15)", color: "#d3ff59" },
                        ORDER_CANCELLED: { background: "rgba(255, 79, 67, 0.15)", color: "#ff7e7e" },
                        ORDER_UPDATED: { background: "rgba(133, 255, 224, 0.15)", color: "#3af5d6" },

                        ANALYSIS_GENERATED: { background: "rgba(54, 98, 244, 0.15)", color: "#67d4ff" },

                        REPORT: { background: "#d135c426", color: "#fa67ff" }
                      }

                      let badgeStyle = { background: "rgba(120,120,120,0.15)", color: "#ddd" }

                      for (const key in logColors) {
                        if (log.action.includes(key)) {
                          badgeStyle = logColors[key]
                          break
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

                        <tr key={index}>

                          <td>{formatTimestamp(log.timestamp)}</td>

                          <td>{log.email || "Admin"}</td>

                          <td>{log.role}</td>

                          <td>

                            <span className={`log-badge`}
                              style={badgeStyle}>
                              {log.action}
                            </span>

                          </td>

                          <td>{log.details}</td>

                        </tr>

                      )

                    })}

                  </tbody>

                </table>

              </div>

            </div>

          </div>

        </div>

      </div>

    </>

  )
}

export default CheckEventLog
