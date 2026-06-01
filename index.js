require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const User = require('./models/User')

const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cookieParser = require('cookie-parser')

const app = express()
app.use(express.json())
app.use(cookieParser())

mongoose.connect(process.env.DATABASR_URI)
    .then((val) => console.log('connected to db'))
    .catch((e) => console.log('error while connecting to DB', e))


// const users = [
//     { id: 1, name: "john", email: "john@gmail.com" },
//     { id: 2, name: "ray", email: "ray@gmail.com" },
//     { id: 3, name: "phil", email: "phil@gmail.com" },
//     { id: 4, name: "rick", email: "rick@gmail.com" }
// ]

function authenticate(req, res, next) {
    const token = req.cookies.token
    if (!token) {
        return res.status(400).json({ message: 'user not authorized' })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (e) {
        return res.status(401).json({ message: 'user not authorized' })
    }

}

app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body
    try {
        const checkEmail = await User.findOne({ email })
        if (checkEmail) {
            return res.status(400).json({ message: 'Email already taken' })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await User.create({ name, email, password: hashedPassword })
        res.status(200).json({ message: 'User created successful' })

    } catch (e) {
        return res.status(500).json({ message: 'Server error', error: e.message })
    }

})

app.post('/login', async (req, res) => {
    const { email, password } = req.body
    try {
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: 'User not found' })
        }
        const result = await bcrypt.compare(password, user.password)
        if (result) {
            const token = jwt.sign({ name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' })
            res.cookie('token', token, { expiresIn: '1d' })
            return res.status(200).json({ message: 'login successful' })
        } else {
            return res.status(400).json({ message: 'wrong credentials' })
        }
    } catch (e) {
        return res.status(500).json({ message: 'server error', error: e.message })
    }
})


app.get('/profile',authenticate,(req,res)=>{
    res.status(200).json(req.user)
})

app.get('/users', async (req, res) => {
    try {
        const users = await User.find({})
        return res.json(users)
    } catch (e) {
        return res.status(500).json(({ message: 'Server error', error: e.message }))
    }
})

app.get('/users/:id', async (req, res) => {
    const userId = req.params.id;
    try {
        const user = await User.findById(userId)
        if (user) {
            res.json(user)
        } else {
            res.status(404).send({ message: 'User not found' })
        }
    } catch (e) {
        return res.status(500).json(({ message: 'Server error', error: e.message }))
    }
})

app.post('/users', async (req, res) => {
    const { name, email } = req.body
    try {
        const newUser = await User.create({ name, email })
        res.status(201).json(newUser)
    } catch (e) {
        return res.status(500).json(({ message: 'Server error', error: e.message }))
    }
})

app.put('/users/:id', async (req, res) => {
    const { name, email } = req.body
    const userId = req.params.id
    try {
        const user = await User.findOneAndUpdate({ _id: userId }, { name, email }, { new: true })
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        res.status(200).json(user)
    } catch (e) {
        return res.status(500).json(({ message: 'Server error', error: e.message }))
    }
})

app.delete('/users/:id', async (req, res) => {

    const userId = req.params.id
    try {
        const user = await User.findByIdAndDelete({ _id: userId })
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        res.status(200).json({ message: 'User deleted', user })
    } catch (e) {
        return res.status(500).json(({ message: 'Server error', error: e.message }))
    }
})

app.listen(3000, () => console.log('Hello world'))