
const User = require("../models/userModel");
const Article = require("../models/articleModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });
};

const RegisterUser = async (req, res) => {
  try {
    const { name, email, age, bio, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Le nom, l'email et le mot de passe sont requis"
      });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(409).json({
        message: "Cet email est déjà utilisé"
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashdPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      age,
      role: "user",
      bio,
      phone,
      password : hashdPassword
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role)
    });

  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res)=>{
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "L'email et le mot de passe sont requis"
      });
    }
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Mot de passe incorrect"
      });
    }

    

return res.status(200).json({
    message: "Connexion réussie",
    token: generateToken(user._id, user.role),
    user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    }
});

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};


const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // Vérifier que les deux mots de passe sont fournis
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "L'ancien et le nouveau mot de passe sont requis"
      });
    }

    // Vérifier la longueur minimale du nouveau mot de passe
    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "Le nouveau mot de passe doit contenir au moins 6 caractères"
      });
    }

    // Récupérer l'utilisateur connecté avec son mot de passe haché
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    // Vérifier l'ancien mot de passe
    const isMatch = await bcrypt.compare(
      oldPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Ancien mot de passe incorrect"
      });
    }

    // Hacher le nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // Sauvegarder les modifications
    await user.save();

    return res.status(200).json({
      message: "Mot de passe mis à jour avec succès"
    });

  } catch (err) {
    return res.status(500).json({
      message: err.message
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  } 
};

const getUsers = async (req, res) => {
  try {
   const users = await User.find();
   return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};



const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    return res.status(200).json(user);

  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Identifiant de ressource invalide (format ObjectId attendu)"
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};



const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

   
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: "Identifiant utilisateur invalide"
      });
    }

    
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

   
    const article = await Article.findOne({ author: id });

    if (article) {
      return res.status(400).json({
        message: "Impossible de supprimer un utilisateur ayant des articles publies"
      });
    }

    
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Utilisateur supprimé avec succès"
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Le rôle doit être 'user' ou 'admin'"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      message: "Rôle mis à jour avec succès",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Identifiant de ressource invalide (format ObjectId attendu)"
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};


module.exports = {
  RegisterUser,
  getUsers,
  getUserById,
  deleteUser,
  loginUser,
  getUserProfile,
  updatePassword,
  updateUserRole
};
