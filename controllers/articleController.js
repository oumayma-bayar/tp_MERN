let articles=[
    { id: 1, title: 'Bienvenue sur le blog', author: 'Admin' },
    { id: 2, title: "Mon premier server express", author: 'Aya' },
    { id: 3, title: "Tester une API avec Postman", author: 'Aya' }
];

const getAllArticles = (req, res) => {
    res.status(200).json({total:articles.length, articles: articles});
};

const getArticleByAuthor = (req, res) => {
    const {author} = req.query;

    let resultat = articles;
    if (author) {
        resultat = articles.filter(a => a.author === author);
    }
    res.status(200).json({ total: resultat.length, articles: resultat });
};

const getArticleById = (req, res) => {
    const id = Number(req.params.id);
    const article = articles.find(a => a.id === id); //=== compare el contenue et type
    if (!article) {
        return res.status(404).json({ error: `Article ${id} not found` });
    }
    res.status(200).json(article);
};

let prochainId = 4 ;
const createArticle = (req, res)=>
{
    const {title, author }= req.body;

    if(!title || !author){
        return res.status(400).json ({error: "le titre et l'auteur sont obligatoires"});

    }
    const nouvelArticle = {id : prochainId, title:title, author: author};
    prochainId = prochainId + 1;
    articles.push(nouvelArticle);

    res.status(201).json({message: 'Article cree', article: nouvelArticle});
};

const updateArticle = (req, res) => {
    const id = Number(req.params.id);
    const {title, author} = req.body;

    const index = articles.findIndex(a => a.id === id);
    if (index === -1) {
        return res.status(404).json({ error: `Article ${id} not found` });
    }

    if (title) articles[index].title = title;
    if (author) articles[index].author = author;
    res.status(200).json({ message: 'Article mis à jour', article: articles[index] });
};

 const deleteArticle = (req, res) => {
    const id = Number(req.params.id);
    const articleExiste = articles.findIndex(a => a.id === id);
    if (articleExiste === -1) {
        return res.status(404).json({ error: `Article ${id} not found` });
    }
    articles.splice(articleExiste, 1);
    res.status(200).json({ message: 'Article supprimé' });
};

module.exports = {
    getAllArticles,
    getArticleByAuthor,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle
};
