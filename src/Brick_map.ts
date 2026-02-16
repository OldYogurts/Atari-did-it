'use strict'



type brick_type =  {
	color : string
	points : number
	armor : number
}
type br = { 
	id : number
	x : number
	y : number
	width : number
	height : number
	type_brick : brick_type
	alive : boolean
}

export let brick1 : brick_type = {
	color : 'red',
	points : 10,
	armor : 0
}

let brick_map : Array<br> = [];

let brick_structure:Array<number> = [5,5,5,5]; /// IMPORTANT , always  APPEND a [1 , in the begining ;
let total_bricks = (arr) => {
	let sum =0
	for (let i =0 ;i < arr.length  ; i++){
		sum += arr[i];
	}
	return sum
}


const addSpecialBrick= (lvl: number ):Array<number>  =>{
	
	brick_structure.unshift(1);
	return brick_structure

}

function get_map_from_lvl(lvl:number ) :Array<br>{
	brick_structure = addSpecialBrick(lvl);
	const start_x = -4 
	let id = 0;
	for (let col=0 ; col <= brick_structure.length ; col++){
		let start_y = 3;
		for (let br = 1; br <= brick_structure[col] ; br ++ ) {
			let brick : br ={
				id : 0,
				x : 0,
				y : 0,
				width : 1,
				height : 0.5,
				type_brick : brick1,
				alive : true
			}
			brick.id = id;
			if (brick.id === 0){
				brick.x = 99999;
				brick.y = 99999;
				

			}else {
				brick.x = start_x + (col * brick.width);
				brick.y = start_y;
				start_y -= brick.height;
			}
			id +=1
			brick_map.push(brick);

		}
	}
	if (id !== total_bricks(brick_structure) ) { console.log("IAMWITHSTUPID") ; SKASE() }
	return  brick_map

}


type Map = {
	map_lvl : Array<br>
	num_tot : number
}
export function Generate_map(lvl:number): Map {
	return {

		map_lvl : get_map_from_lvl(lvl),
		num_tot : total_bricks(brick_structure) -1
	}
	

}
