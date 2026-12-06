import { Fragment } from 'react'
import { useStoreConfig } from '../../hooks/useStoreConfig.js'
import { getLoginImage } from '../../utils/productCatalog.js'

function renderMultilineText(text) {
  return String(text || '')
    .split('\n')
    .map((line, idx) => (
      <Fragment key={idx}>
        {idx > 0 && <br />}
        {line}
      </Fragment>
    ))
}

function AuthVisual() {
  const { branding, shopName } = useStoreConfig()
  const imageUrl = getLoginImage(branding)

  return (
    <div
      className="login-visual"
      style={{ backgroundImage: `url(${imageUrl})` }}
    >
      <div className="login-visual__copy">
        <h1>{renderMultilineText(branding?.loginHeading || 'Quality products.\nDelivered daily.')}</h1>
        <p>{branding?.loginSubheading || `WELCOME TO ${shopName.toUpperCase()}`}</p>
      </div>
    </div>
  )
}

export default AuthVisual
