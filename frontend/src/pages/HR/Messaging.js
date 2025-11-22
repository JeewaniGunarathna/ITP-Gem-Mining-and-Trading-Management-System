"use client"

import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import Select from "react-select"
import { Send, Edit3, Trash2, X, MessageSquare, User, Loader2 } from "lucide-react"
import axios from "axios"
import "../../styles/HR/messaging.css"

function Messaging() {
  const [employees, setEmployees] = useState([])
  const [messages, setMessages] = useState([])
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [messageText, setMessageText] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [editingMessage, setEditingMessage] = useState(null)

  const fetchEmployees = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get("http://localhost:5001/employee/getEmp")
      setEmployees(response.data)
    } catch (err) {
      setError(err.message || "Something went wrong")
      toast.error("Failed to load employees")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchMessages = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get("http://localhost:5001/message/getMassage")
      setMessages(response.data)
    } catch (err) {
      setError(err.message || "Something went wrong")
      toast.error("Failed to load messages")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [])

  const employeeOptions = employees.map((emp) => ({
    value: emp._id,
    label: emp.fullName,
    profilePicture: emp.profilePicture,
  }))

  const handleSend = async () => {
    if (!selectedEmployee || !messageText.trim()) {
      toast.error("Please select an employee and enter a message")
      return
    }

    try {
      setIsSubmitting(true)
      const newMessage = {
        employeeId: selectedEmployee.value,
        employeeName: selectedEmployee.label,
        employeeImage: selectedEmployee.profilePicture,
        text: messageText,
      }

      await axios.post("http://localhost:5001/message/addMassage", newMessage)
      await fetchMessages()
      toast.success("Message sent successfully!")
      setMessageText("")
      setSelectedEmployee(null)
    } catch (err) {
      console.error("Error sending message:", err)
      toast.error("Failed to send message")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (message) => {
    setEditingMessage(message)
    setMessageText(message.text)

    // Find the employee in options
    const employee = employeeOptions.find((emp) => emp.value === message.employeeId)
    setSelectedEmployee(employee)
  }

  const handleUpdate = async () => {
    if (!messageText.trim()) {
      toast.error("Message cannot be empty")
      return
    }

    try {
      setIsSubmitting(true)
      await axios.put(`http://localhost:5001/message/updateMassage/${editingMessage._id}`, {
        text: messageText,
      })
      await fetchMessages()
      toast.success("Message updated successfully!")
      setMessageText("")
      setSelectedEmployee(null)
      setEditingMessage(null)
    } catch (err) {
      console.error("Error updating message:", err)
      toast.error("Failed to update message")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingMessage(null)
    setMessageText("")
    setSelectedEmployee(null)
  }

  const handleDelete = async (messageId) => {
    try {
      setIsLoading(true)
      // Fixed the URL path (removed extra slash)
      await axios.delete(`http://localhost:5001/message/deleteMassage/${messageId}`)
      await fetchMessages()
      toast.success("Message deleted successfully!")
    } catch (err) {
      console.error("Error deleting message:", err)
      toast.error("Failed to delete message")
    } finally {
      setIsLoading(false)
    }
  }

  const filteredMessages = activeTab === "unread" ? messages.filter((msg) => !msg.isRead) : messages

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Messaging Center</h1>
          <p className="text-gray-500 mt-1">Communicate with your mining crew</p>
        </div>
        <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg self-start">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 text-sm rounded-md transition-all ${
              activeTab === "all" ? "bg-primary text-white shadow-sm" : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Messages
          </button>
          <button
            onClick={() => setActiveTab("unread")}
            className={`px-4 py-2 text-sm rounded-md transition-all ${
              activeTab === "unread" ? "bg-primary text-white shadow-sm" : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            Unread
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Message Composition */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <h2 className="text-xl font-semibold flex items-center text-gray-800">
              <MessageSquare className="h-5 w-5 mr-2 text-primary" />
              {editingMessage ? "Edit Message" : "New Message"}
            </h2>
          </div>

          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Crew Member</label>
              <Select
                value={selectedEmployee}
                onChange={setSelectedEmployee}
                options={employeeOptions}
                className="react-select-container"
                classNamePrefix="react-select"
                isClearable
                isDisabled={!!editingMessage}
                placeholder="Search employee..."
                formatOptionLabel={({ label, profilePicture }) => (
                  <div className="flex items-center">
                    {profilePicture ? (
                      <img
                        src={profilePicture || "/placeholder.svg"}
                        alt={label}
                        className="w-8 h-8 rounded-full mr-3 object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-200 mr-3 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-500" />
                      </div>
                    )}
                    <span>{label}</span>
                  </div>
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Message</label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition min-h-[150px] resize-none"
                placeholder="Type your message here..."
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              {editingMessage ? (
                <>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg flex items-center transition"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdate}
                    disabled={isSubmitting || !messageText.trim()}
                    className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center shadow-sm hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Edit3 className="h-4 w-4 mr-1" />
                    )}
                    Update
                  </button>
                </>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={isSubmitting || !selectedEmployee || !messageText.trim()}
                  className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center shadow-sm hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />}
                  Send
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Message History */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <h2 className="text-xl font-semibold flex items-center text-gray-800">
              <MessageSquare className="h-5 w-5 mr-2 text-primary" />
              Message History
            </h2>
          </div>

          {isLoading && messages.length === 0 ? (
            <div className="p-8 text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <p className="mt-4 text-gray-500">Loading messages...</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {filteredMessages.length === 0 ? (
                <div className="p-8 text-center">
                  <MessageSquare className="h-10 w-10 mx-auto text-gray-400" />
                  <h3 className="mt-3 text-lg font-medium text-gray-900">No messages found</h3>
                  <p className="mt-1 text-gray-500">
                    {activeTab === "unread"
                      ? "You don't have any unread messages"
                      : "You haven't sent any messages yet"}
                  </p>
                </div>
              ) : (
                filteredMessages.map((message) => (
                  <div key={message._id} className="p-5 hover:bg-gray-50 transition group">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start space-x-3">
                        {message.employeeImage ? (
                          <img
                            src={message.employeeImage || "/placeholder.svg"}
                            alt={message.employeeName}
                            className="w-10 h-10 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-500" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-900">{message.employeeName}</h3>
                            {!message.isRead && (
                              <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">New</span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {new Date(message.createdAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleEdit(message)
                          }}
                          className="text-gray-500 hover:text-primary p-1 rounded-full hover:bg-primary/10 transition"
                          title="Edit"
                        >
                          <Edit3 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(message._id)
                          }}
                          className="text-gray-500 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition"
                          title="Delete"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 text-gray-700 pl-13 bg-gray-50 p-3 rounded-lg">{message.text}</div>
                    {message.updatedAt !== message.createdAt && (
                      <p className="mt-2 text-xs text-gray-500 pl-13">
                        Edited {new Date(message.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Messaging
