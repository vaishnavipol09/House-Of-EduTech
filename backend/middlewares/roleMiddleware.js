const Document = require("../models/Document")

const allowRoles = (...roles)=>{
    return async (req, res, next)=>{
        try{
            const {id} = req.params

            const document = await Document.findById(id);

            if(!document){
                return res.status(404).json({
                    message: "Document not found",
                })
            }

            const collaborator = document.collaborators.find(
                (c) => c.user.toString() === req.user.id
            );

            

            if(!collaborator){
                return res.status(403).json({
                    message: "Access denied",
                })
            }

            if(!roles.includes(collaborator.role)){
                return res.status(403).json({
                    message: "Permission denied",
                })
            }

            req.document = document;
            next()
        }
        catch(error){
            console.log(error);
            
            res.status(500).json({
                message: "Server Error"
            })
        }
    }
}


module.exports = allowRoles