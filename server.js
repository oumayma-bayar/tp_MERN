const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Hello, World!" });
});

const articles=[
    { id: 1, title: 'Bienvenue sur le blog', author: 'Admin' },
    { id: 2, title: "Mon premier server express", author: 'Aya' },
    { id: 3, title: "Tester une API avec Postman", author: 'Aya' }
];

app.get("/api/articles", (req, res) => {
    res.json({total:articles.length, articles: articles});
});

app.get("/api/articles/:id", (req, res) => {
    const id = Number(req.params.id);
    const article = articles.find(a => a.id === id); //=== compare el contenue et type
    if (!article) {
        return res.status(404).json({ error: `Article ${id} not found` });
    }
    res.json(article);
});

app.get('/api/articles', (req, res) => {
    const {author} = req.query;

    let resultat = articles;
    if (author) {
        resultat = articles.filter(a => a.author === author);
    }
    res.json({ total: resultat.length, articles: resultat });
});

let prochainId = 4 ;
app.post('/api/articles' , (req, res)=>
{
    const {title, author }= req.body;

    if(!title || !author){
        return res.status(400).json ({error: "le titre et l'auteur sont obligatoires"});

    }
    const nouvelArticle = {id : prochainId, title:title, author: author};
    prochainId = prochainId + 1;
    articles.push(nouvelArticle);

    res.status(201).json({message: 'Article cree', article: nouvelArticle});
}
)

const users = [
    {
        id: 1,
        name: "Alice",
        email: "alice@example.com"
    },
    {
        id: 2,
        name: "Bob",
        email: "bob@example.com"
    },
    {
        id: 3,
        name: "Charlie",
        email: "charlie@example.com"
    }
];



app.get("/about", (req, res) => {
    res.json({
        application: "Mon API",
        name: "Oumayma Bayar",
        version: "1.0.0"
    });
});



app.get("/api/users", (req, res) => {
    res.json({
        total: users.length,
        users: users
    });
});



app.get("/api/users/:id", (req, res) => {
    const id = Number(req.params.id);

    const user = users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé"
        });
    }

    res.json(user);
});


app.post("/contact", (req, res) => {
    const { email, message } = req.body;

    if (!email || !message) {
        return res.status(400).json({
            message: "Les champs email et message sont obligatoires"
        });
    }

    res.status(200).json({
        message: "Merci, votre message a bien été reçu"
    });
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
