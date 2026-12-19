import ResponseFormatter from "../utils/responseFormatter.js";

const authorize = (allowedRoles = [])=>(req,res,next)=>{
    try {
        if(!req.user || !req.user.role ){
            return res.status(401).json(ResponseFormatter.error("Forbidden",401));
        }

        if(allowedRoles.length === 0){
            return next();
        }

        if(!allowedRoles.includes(req.user.role)){
            return res.status(403).json(ResponseFormatter.error("insufficient permissions" , 403));
        }
        next();
    } catch (error) {
        return res.status(403).json(ResponseFormatter.error("forbidden", 403));
    }
}

export default authorize