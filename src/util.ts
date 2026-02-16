"use strict"


export const Game_box = {
          width : 10,
          height :10,
  
          left_wall : -5,
          right_wall : 5,
        
          top_wall :   5,
          bottom_wall : -5,
       
          color : 0x111111,
          boundary_color : 0xCFFF04
 };       
type brick_type =  {
         color : string
         points : number
         armor : number
 }
export  type br = {
         id : number
         x : number
         y : number
         width : number
         height : number
         type_brick : brick_type
         alive : boolean
 }
 
export const brick1 : brick_type = {
         color : 'red',
         points : 10,
         armor : 0
 }


type pd = {
	 width : number;
         height : number;
         depth : number;
         color : number;
 }
export const paddleStruct:pd = {
        width : 1,
        height : 0.2,
        depth : 0,
        color : 0xFFFFFF,
}
 export const ballStruct = {
        radius : 0.2,
        color  : 0xFFFFFF,
}       
         
 export const space = {
      mleft : -3.5,
      mright: 3.5
}; 




     
