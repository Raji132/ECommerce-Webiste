import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getOrder } from './orderData.js'
import './AccountTransactions.css'

const allowedTypes = ['image/jpeg', 'image/png']
const maxFileSize = 5 * 1024 * 1024

function Returns() {
  const { orderId } = useParams()
  const order = getOrder(orderId)
  const [reason, setReason] = useState('Damaged in transit')
  const [description, setDescription] = useState('The display case arrived cracked.')
  const [files, setFiles] = useState([])
  const [fileError, setFileError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  if (!order || order.status !== 'Delivered') {
    return <Navigate to="/my-account/orders" replace />
  }

  const deliveryDate = order.deliveredAt
    ? `Delivered ${order.deliveredAt}`
    : `Order placed ${order.placed}`

  const handleFilesChange = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.includes(file.type) || file.size > maxFileSize
    )

    if (invalidFile) {
      const problem = !allowedTypes.includes(invalidFile.type)
        ? 'Upload JPG or PNG images only.'
        : 'Each image must be 5 MB or smaller.'
      setFiles([])
      setFileError(problem)
      event.target.value = ''
      return
    }

    setFiles(selectedFiles)
    setFileError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <header className="account-heading transaction-heading">
        <h1>Request a return.</h1>
        <p>We&apos;ll help make it right. Returns within 7 days of delivery.</p>
      </header>

      <section className="return-order" aria-label="Selected order">
        <div>
          <h2>Order #{order.id}</h2>
          <p>{order.items[0]?.name} · {deliveryDate}</p>
        </div>
        <strong>Selected <span aria-hidden="true">✓</span></strong>
      </section>

      <form className="return-form" onSubmit={handleSubmit}>
        <label className="return-form__field" htmlFor="return-reason">
          <span>Reason for return</span>
          <select
            id="return-reason"
            onChange={(event) => setReason(event.target.value)}
            required
            value={reason}
          >
            <option>Damaged in transit</option>
            <option>Item arrived defective</option>
            <option>Wrong item received</option>
            <option>Other</option>
          </select>
        </label>

        <label className="return-form__field" htmlFor="return-description">
          <span>Tell us what happened</span>
          <textarea
            id="return-description"
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={2}
            value={description}
          />
        </label>

        <div className="return-form__upload">
          <label htmlFor="return-photos">
            <strong aria-hidden="true">+</strong>
            <span>{files.length ? `${files.length} photo${files.length === 1 ? '' : 's'} selected` : 'Upload photos of item & packaging'}</span>
            <small>JPG / PNG up to 5 MB each</small>
          </label>
          <input
            accept="image/jpeg,image/png"
            id="return-photos"
            multiple
            onChange={handleFilesChange}
            type="file"
          />
          {fileError && <p className="return-form__error" role="alert">{fileError}</p>}
        </div>

        <p className="return-form__refund">
          Refund destination: Original payment method · {order.total}
        </p>

        {submitted && (
          <p className="return-form__success" role="status">
            Your return request has been submitted. We&apos;ll email you with the next steps.
          </p>
        )}

        <div className="transaction-actions">
          <button className="transaction-button" type="submit">
            {submitted ? 'Request submitted ✓' : 'Submit return request'}
          </button>
          <Link className="transaction-secondary-link" to="/my-account/orders">
            Back to orders
          </Link>
        </div>
      </form>
    </>
  )
}

export default Returns
