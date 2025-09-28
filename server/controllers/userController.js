import sql from "../configs/db.js"

//get all stuffs created by one user (with their user_id)
export const getUserCreations= async (req, res)=>{
  try {
    const {userId}= req.auth()

    const creations= await sql`SELECT * FROM creations WHERE user_id = ${userId} ORDER BY created_at DESC`;

    res.json({success:true, creations}) //response that all stuffs

  } catch (error) {
    res.json({success: false, message: error.message})
  }
}


//get all published creations 
export const getPublishedCreations= async (req, res)=>{
  try {

    const creations= await sql`SELECT * FROM creations WHERE publish= true ORDER BY created_at DESC`;

    res.json({success:true, creations}) //response that all published creations

  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

//get all like  
export const toggleLikeCreation= async (req, res)=>{
  try {

    const {userId}= req.auth()
    const {id}= req.body //creations id

    const [creation]= await sql`SELECT * FROM creations WHERE id=${id}`
    if(!creation){
      return res.json({success:false, message: "Creations not found"})
    }
    const currentLikes=creation.likes;
    const userIdStr= userId.toString(); //convert that userId into str
    let updatedLikes;
    let message;
    if(currentLikes.includes(userIdStr)){  //remove the like
      updatedLikes= currentLikes.filter((user) => user !== userIdStr);
      message= 'Creation Unliked'
    }
    else{
      updatedLikes= [...currentLikes, userIdStr] //add like with current like
      message= 'Creation Liked'
    }

    const formattedArray= `{${updatedLikes.join(',')}}`

    await sql`UPDATE creations SET likes= ${formattedArray}::text[] WHERE id= ${id}`; //update the likes in db
   

    res.json({success:true, message}) 
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}