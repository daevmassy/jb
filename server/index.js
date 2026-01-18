require('dotenv').config()
const express = require('express')
const cors = require('cors')

const productsRouter = require('./routes/products')
const ordersRouter = require('./routes/orders')
const authRouter = require('./routes/auth')
const paymentsRouter = require('./routes/payments')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/products', productsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/auth', authRouter)
app.use('/api/payments', paymentsRouter)

app.get('/', (req, res) => res.json({ name: 'Curated API', status: 'ok' }))

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`Curated API listening on ${port}`))
