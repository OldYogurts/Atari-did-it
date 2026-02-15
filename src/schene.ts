import * as THREE from 'three';
// TODO: DEBUGG BALL (REMEMBER LIMITS ON TOP WALL)



// TODO : *** BRICKS ***

//	 TODO :: MAKE A BRICK GEOMETRY 
//	 TODO :: MAKE A MATERIAL THAT HAS DISTINCT EDGES ...
//	 TODO :: MAKE A SERIES OF BRICKMESHSES according to brick map
//	 TODO :: UPDATE BRICK MAP WITH UPDATE_BRICKS(map);
//	 TODO :: PLAY 


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75,window.innerWidth /window.innerHeight ,0.1,1000);
const render = new THREE.WebGLRenderer();


const Game_box = {
	width : 10,
	height :10,

	left_wall : -5,
	right_wall : 5,
	top_wall :   5,
	bottom_wall : -5,
	color : 0x111111,
	boundary_color : 0xCFFF04
};
const paddleStruct = {
	width : 1,
	height : 0.2,
	depth : 0,
	color : 0xFFFFFF
}
const ballStruct = {
	radius : 0.2,
	color  : 0xFFFFFF,
}

const space = {
      mleft : -3.5,
      mright: 3.5
};

const brick1 = {
	brick_width : 1,
	brick_height : 1,
	brick_color : 0x333333,
	points :10

}

// _______________________________________________
// |**** GENERATE MAP (ARRAY OF BRICK OBJECTS **** |
// ----------------------------------------------- 


const begin_bricks_y= 2;
const begin_bricks_x =-3;

const columns = 3;
const rows = 5;
function generate_map(rows,columns){
	let brick_map = [];
	let count =0;
	let prev_x = begin_bricks_x;
	let prev_y = begin_bricks_y;
	for (let col=0; col < columns; col++){
		for (let row=0; row < rows ; row++){
			let brick = {
				brick_id : "",
				x : 0,
				y : 0,
				width : brick1.brick_width,
				height: brick1.brick_height,
				color : brick1.brick_color,
				exposed : true,
				points : brick1.points,
				alive : true
			};
			brick.id = count
			brick.x = prev_x + brick1.brick_width
			brick.y = prev_y
			

			id +=1;
			prev_x = brick.x
		}
		prev_y +=brick1.brick_height;
	}
	return {
		map : brick_map,
		num_of_bricks : count
	}
}

// _______________________________________________
// |**** 	GENERATE SCENE 		    **** |
// ----------------------------------------------- 
render.setSize(window.innerWidth/2,window.innerHeight/2);
document.body.appendChild(render.domElement);
console.log(window.innerWidth/2,window.innerHeight/2);


const paddle_geometry = new THREE.BoxGeometry(paddleStruct.width,paddleStruct.height,paddleStruct.depth);
const paddle_material = new THREE.MeshBasicMaterial( { color : paddleStruct.color } );
const paddle = new THREE.Mesh(paddle_geometry,paddle_material)

const ball_geometry = new THREE.CircleGeometry(ballStruct.radius);
const ball_material = new THREE.MeshBasicMaterial( { color : ballStruct.color } );
const ball = new THREE.Mesh(ball_geometry,ball_material);
scene.add(paddle,ball);

camera.position.z = 7
const brick_geometry = new THREE.BoxGeometry()

	
let ballx = ball.position.x;
let bally = ball.position.y;
// _____________________________________
// |**** PADDLE MOVEMENT FUNCTION **** |
// ------------------------------------_ 

// PLAYER INPUT 
// keyup === FALSE , keydown === TRUE

let left_dir = {
	code : 65,
	is_down : false,
	last_pressed : false
};

let right_dir = {
	code : 68,
	is_down :false,
	last_pressed : false

};

function log_event_down(e){

	if (e.keyCode === left_dir.code) 
	{
		left_dir.is_down = true;
		left_dir.last_pressed = true;
		right_dir.last_pressed = false;
	}
	if (e.keyCode === right_dir.code)
	{
		right_dir.is_down = true;
		right_dir.last_pressed = true;
		left_dir.last_pressed = false

	}	



}
function log_event_up(e){
	if (e.keyCode === left_dir.code)
	{
		left_dir.is_down = false;
		if (right_dir.is_down)
		{
			right_dir.last_pressed = true;
		}
		
	}
	if (e.keyCode === right_dir.code)
	{
		right_dir.is_down = false;
		if(left_dir.is_down)
		{
			left_dir.last_pressed = true;
			
		}
	}

}

function directionManager(){
	let direction;
	if ((left_dir.is_down) && (left_dir.last_pressed))
	{
		direction = -1;

	}
	if ((right_dir.is_down) && (right_dir.last_pressed))
	{
		direction = 1
	}
	if ((left_dir.is_down) && (right_dir.is_down))
	{
		if(left_dir.last_pressed)
		{
			direction = -1
		}
		if(right_dir.last_pressed)
		{
			direction = 1
		}
	}
	return direction;
}



window.addEventListener("keydown",(e) => {log_event_down(e)});
	
window.addEventListener("keyup" , (e) => {log_event_up(e)});



//const directionManager = (m) => {
//	let direction
//	if 	((m === 65) || (m===97)) { direction = -1 }
//	else if ((m === 68) || (m ===100)){ direction =  1 }
//	else	           { direction =  0 }
//	return direction
//}
	


const paddle_pos_y = -3;
const Paddle_step = 0.2; 
const paddleLimitManager= (x,dir) => {
	let Allowed_to_move = true;
	let left_limit = (x -paddleStruct.width/2 - Paddle_step < Game_box.left_wall);
	let right_limit = (x + paddleStruct.width/2 + Paddle_step > Game_box.right_wall);
	if ((left_limit) && (dir ===-1))
 	{
			Allowed_to_move = false;
	}
	if ( (right_limit) && (dir ===1)){
			Allowed_to_move = false;

	}
	return Allowed_to_move;
}

const paddleMove = (paddle_pos_x) => {
	let new_paddle_pos_x;
	let dir = directionManager()
	if (paddleLimitManager(paddle_pos_x,dir)){
		if      (dir === 1)  	 { new_paddle_pos_x = paddle_pos_x + Paddle_step;}
		else if (dir ==-1) 	 { new_paddle_pos_x = paddle_pos_x - Paddle_step;}
		else 			 { new_paddle_pos_x = paddle_pos_x}
		return new_paddle_pos_x
	}
	return paddle_pos_x
}

const update_paddle= () => {

	paddle.position.y = paddle_pos_y;
	paddle.position.x =paddleMove(paddle.position.x);
}


// __________________________________________________
// |**** BALL MOVEMENT FUNCTION AND BRICK REMOVER * |
// -------------------------------------------------- 

const Ball_step = 0.1;
const init_velocity = -Ball_step;
var currentVelocity = {
	velocity_x : 0,
	velocity_y : init_velocity
};


const reverse_velocity = (init_velocity) => {
	return (-1) * init_velocity;

}

// BRICK MAP = [ brick_id,x,y,width,height, color,exposed,points,alive]
function remove_item_from_array(item_id , arr){
	let idx = arr.findIndex( (obj, i=0) => {  
			if (obj.id !== item_id) {
				i+=1
			}else if (arr.length === 1) { return 0}
			else {
				return i
			}
	});

	if ((idx > -1) && (arr.length > -1))   {
			arr.splice(idx,1);
	}
	return arr

}
function destroy_brick(brick,objects){
	var obj = scene.getObjectByName(brick.id)


	let new_objects = remove_item_from_array(brick.name,objects);
	scene.remove(obj);
	return new_objects
}


function tick(paddle_position_x , ball_position_x , ball_position_y , brick_map){
	// PADDLE TICK and LOSE_GAME 
	if (ball_position_y <= paddle_pos_y + 2*Ball_step){
		if ((ball_position_x <= paddle_position_x + paddleStruct.width/2) &&
		    (ball_position_x >= paddle_position_x - paddleStruct.width/2) &&
		   (ball_position_y >= paddle_pos_y - 2* paddleStruct.height) )
		{	

			ball_position_y += Ball_step
			console.log("paddleHIT")
			currentVelocity.velocity_y =  Ball_step;
		
			if (ball_position_x <= paddle_position_x)
			{
				currentVelocity.velocity_x = -Ball_step;
			}
			else
			{	
				currentVelocity.velocity_x = Ball_step;
			}
			
			
		}
	
		if (ball_position_y <= Game_box.bottom_wall) 
		{
			console.log("LOSE_GAME");
			currentVelocity.velocity_y = 0;
			error;
		}

	
	}
	if (ball_position_y >= Game_box.top_wall - 2*Ball_step)
	{
		console.log("TOP")
		currentVelocity.velocity_y = - Ball_step;
	
	}
	if (ball_position_x >= Game_box.right_wall)
	{	
		console.log("RIGHT");
		currentVelocity.velocity_x = -Ball_step
	}
	if (ball_position_x <= Game_box.left_wall)
	{
		console.log("LEFT");
		currentVelocity.velocity_x = Ball_step
	}
		
////k
//	// BRICK HIT ??? HMMMMMM MAYBE RETHINK THE MAP ARRAY AND STUFS
//	for (let i in brick_map){
//		let brick = brick_map[i];
//		if(brick[exposed_idx]){
//			if (ball_y >= brick[y_idx]-Ball_step/2){
//				if (( ball_x >= brick.x - brick.brick_width/2) && (ball_x <= brick.x + brick.brick_width/2)){
//					currentVelocity.velocity_y = (-1)* currentVelocity.velocity_y;
//					destroy_brick(brick.brick_id);
//				}
//			}
//		}
//	} 
	let new_ball_pos_x = ball_position_x + currentVelocity.velocity_x;
	let new_ball_pos_y = ball_position_y + currentVelocity.velocity_y;
	return {
		ball_x : new_ball_pos_x,
		ball_y : new_ball_pos_y
	}
}


const update_ball = () => {

 	ball.position.x = tick(paddle.position.x,ball.position.x,ball.position.y,brick_map ).ball_x
 	ball.position.y = tick(paddle.position.x,ball.position.x,ball.position.y,brick_map ).ball_y
}
	

// ***********************************************************************
// RUN THE LOOP
let brick_map = {};
function game_loop(){
	update_paddle()
	update_ball();
	//update_bricks(brick_map);
}
	
function animate() {

	game_loop(ball.position.x,ball.position.y);
	render.render(scene,camera);
}


export function Play(){
	render.setAnimationLoop(animate);

}
