const path = require('path');
const express = require('express');
const sanitizer = require('sanitizer');

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

const sanitizeTodo = (value = '') => sanitizer.escape(String(value).trim());
let todolist = [];

app.get('/api/todo', (req, res) => {
    res.json(todolist);
});

app.post('/api/todo', (req, res) => {
    const newTodo = sanitizeTodo(req.body.newtodo || req.body.todo || '');
    if (!newTodo) {
        return res.status(400).json({ error: 'Todo text is required.' });
    }
    todolist.push(newTodo);
    return res.status(201).json({ index: todolist.length - 1, todo: newTodo });
});

app.put('/api/todo/:id', (req, res) => {
    const todoIdx = parseInt(req.params.id, 10);
    if (Number.isNaN(todoIdx) || !todolist[todoIdx]) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    const updatedTodo = sanitizeTodo(req.body.editTodo || req.body.todo || req.body.text || '');
    if (!updatedTodo) {
        return res.status(400).json({ error: 'Todo text is required.' });
    }

    todolist[todoIdx] = updatedTodo;
    return res.json({ index: todoIdx, todo: updatedTodo });
});

app.delete('/api/todo/:id', (req, res) => {
    const todoIdx = parseInt(req.params.id, 10);
    if (Number.isNaN(todoIdx) || !todolist[todoIdx]) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    const removed = todolist.splice(todoIdx, 1);
    return res.json({ index: todoIdx, todo: removed[0] });
});

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found.' });
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Todolist running on http://0.0.0.0:${port}`);
    });
}

module.exports = app;
