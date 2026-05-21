const express = require('express')

const app = express()
app.use(express.json())


const users = [
    { id: 1, name: "john", email: "john@gmail.com" },
    { id: 2, name: "ray", email: "ray@gmail.com" },
    { id: 3, name: "phil", email: "phil@gmail.com" },
    { id: 4, name: "rick", email: "rick@gmail.com" }
]

app.get('/users', (req, res) => {
    res.json(users)
})

app.get('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    console.log(userId)
    const user = users.find(({ id }) => id === userId)

    if (user) {
        res.json(user)
    } else {
        res.status(404).send({ message: 'User not found' })
    }
})

app.post('/users', (req, res) => {
    const { name, email } = req.body
    const id = users.length > 0 ? Math.max(...users.map(({ id }) => id)) : 0
    const newUser = { id: id + 1, name, email }
    users.push(newUser)
    res.status(201).json(newUser)
})

app.put('/users/:id', (req, res) => {
    const { name, email } = req.body
    const userId = parseInt(req.params.id)
    const user = users.find(({ id }) => id === userId)
    console.log(user, !user)
    if (!user) {
        res.status(404).json({ message: 'User not found' })
        return
    }

    user.name = name
    user.email = email
    res.status(200).json(user)
})

app.delete('/users/:id', (req, res) => {

    const userId = parseInt(req.params.id)
    const userIndex = users.findIndex(({ id }) => id === userId)
    if (userIndex === -1) {
        res.status(404).json({ message: 'User not found' })
        return
    }
    users.splice(userIndex, 1)
    res.status(200).json({ message: 'User deleted' })
})

app.listen(3000, () => console.log('Hello world'))