const {estNonVide, estEmailValide} = require('../utils/validators');

let users = [
    {
        id: 1,
        name: "oumayma",
        email: "oumayma@gmail.com",
        role: "admin"
    },
    {
        id: 2,
        name: "manar",
        email: "manar@gmail.com",
        role: "user"
    },
    {
        id: 3,
        name: "rania",
        email: "rania@gmail.com",
        role: "user"
    }
];

const getAllUsers = (req,res) =>{
    const {role} = req.query;
let  resultat = users;
if(role){
    resultat = users.filter(u => u.role === role);
}
    res.status(200).json({total: resultat.length, users: resultat});  
};

const getUserById = (req,res) =>{
    const id = Number(req.params.id);
    const user = users.find(u => u.id === id);
    if (!user) {
        return res.status(404).json({ error: `User ${id} not found` });
    }
    res.status(200).json(user);
};
const createUser = (req, res) => {
    const { name, email, role } = req.body;

    if (!estNonVide(name)) {
        return res.status(400).json({
            error: "Le nom est obligatoire et ne doit pas être vide"
        });
    }

    if (!estEmailValide(email)) {
        return res.status(400).json({
            error: "L'email est invalide : il doit contenir @"
        });
    }

    const nouvelUser = {
        id: users.length + 1,
        name: name.trim(),
        email: email.trim(),
        role: role.trim()
    };

    users.push(nouvelUser);

    res.status(201).json({
        message: "Utilisateur créé",
        user: nouvelUser
    });
};


const deleteUser = (req,res) =>{
    const id = Number(req.params.id);
    const userExiste = users.some(u => u.id === id);
    if (!userExiste) {
        return res.status(404).json({ error: `User ${id} not found` });
    }
    users = users.filter(u => u.id !== id);
    res.status(200).json({ message: 'User deleted' });
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    deleteUser
};