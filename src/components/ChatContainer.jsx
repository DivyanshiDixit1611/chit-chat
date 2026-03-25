import React from 'react'
import assets from '../assets/assets'

function ChatContainer({selectUser,setSelectUser}) {
  return selectedUser ?(
    <div>
      <div className='flex items-center gap-3 py-3 mx-4 borber-b border-stone-500'>
        <img src={assets.profile_martin} alt="" className="w-8 rounded-full"/>
        <p className='flex-1 text-lg text-white flex items-center gap-2'>
          Martin johnson
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
        </p>
        <img onClick={()=>setSelectUser(null)} ssrc={assets.arrow_icon} alt="" className='md:hidden max-w-7'/>
        <img src={assets.help_icon} alt="" className='max-md:hidden max-w-5'/>


      </div>
    </div>):
    (
      <div>
        <img src={assets.logo_icon} className='max-w-16' alt=""/>
        <p className='text-lg font-medium text-white'>CHAT ANYTIME, ANYWHERE , TO ANYONE</p>
      </div>

    )

    
  
}

export default ChatContainer