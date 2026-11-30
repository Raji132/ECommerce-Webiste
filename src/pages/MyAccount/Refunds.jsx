import { Link } from 'react-router-dom'
import { orders } from './orderData.js'
import './AccountTransactions.css'

const refundMilestones = [
  { title: 'Return approved', detail: '21 Sep · Quality check passed' },
  { title: 'Refund initiated', detail: '22 Sep · Sent to original payment method' },
  { title: 'Refund completed', detail: '25 Sep · Credited to Visa •••• 4342' },
]

function Refunds() {
  const refund = orders.find((order) => order.status === 'Refunded')

  return (
    <>
      <header className="account-heading transaction-heading">
        <h1>Your refunds.</h1>
        <p>Track every refund, from approval to your account.</p>
      </header>

      {refund ? (
        <>
          <section className="refund-summary" aria-label="Refund details">
            <div>
              <h2>Refund #RF-{refund.id.slice(-5)} · {refund.total}</h2>
              <p>Order #{refund.id} · {refund.items[0]?.name}</p>
            </div>
            <strong>Completed <span aria-hidden="true">✓</span></strong>
          </section>

          <ol className="refund-timeline" aria-label="Refund progress">
            {refundMilestones.map((milestone) => (
              <li className="refund-timeline__step" key={milestone.title}>
                <span aria-hidden="true">✓</span>
                <div>
                  <h3>{milestone.title}</h3>
                  <p>{milestone.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="refund-reference">Bank reference: RRN281047751</p>
          <Link className="transaction-button transaction-button--dark" to="/my-account/support">
            Contact support
          </Link>
        </>
      ) : (
        <section className="transaction-empty">
          <p>No refunds to show right now.</p>
          <Link to="/my-account/orders">View your orders</Link>
        </section>
      )}
    </>
  )
}

export default Refunds
