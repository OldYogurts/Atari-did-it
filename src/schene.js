"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Play = Play;
var THREE = require("three");
var MapGen = require("./Brick_map.ts");
// TODO : *** BRICKS ***
//	 TODO :: GENERATE BRICK MAP ARRAY of BRICK OBJECTS [brick_id,x,y,width,height, color,exposed,points,alive]
//	 TODO :: UPDATE BRICK MAP WITH UPDATE_BRICKS(map);
//	 TODO :: PLAY 
//	 TODO :: MAKE A BRICK GEOMETRY 
//	 TODO :: MAKE A MATERIAL THAT HAS DISTINCT EDGES ...
//	 TODO :: MAKE A SERIES OF BRICKMESHSES according to brick map
var scene = new THREE.Scene();
var camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
var render = new THREE.WebGLRenderer();
var lvl = 1;
var brick_map = MapGen.Generate_map(lvl).map_lvl;
var number_of_bricks = MapGen.Generate_map(lvl).num_tot;
var Game_box = {
    width: 10,
    height: 10,
    left_wall: -5,
    right_wall: 5,
    top_wall: 5,
    bottom_wall: -5,
    color: 0x111111,
    boundary_color: 0xCFFF04
};
var paddleStruct = {
    width: 1,
    height: 0.2,
    depth: 0,
    color: 0xFFFFFF,
};
var ballStruct = {
    radius: 0.2,
    color: 0xFFFFFF,
};
var space = {
    mleft: -3.5,
    mright: 3.5
};
// _______________________________________________
// |**** GENERATE MAP (ARRAY OF BRICK OBJECTS **** |
// ----------------------------------------------- 
// _______________________________________________
// |**** 	GENERATE SCENE 		    **** |
// ----------------------------------------------- 
render.setSize(window.innerWidth / 2, window.innerHeight / 2);
document.body.appendChild(render.domElement);
var paddle_geometry = new THREE.BoxGeometry(paddleStruct.width, paddleStruct.height, paddleStruct.depth);
var paddle_material = new THREE.MeshBasicMaterial({ color: paddleStruct.color });
var paddle = new THREE.Mesh(paddle_geometry, paddle_material);
var ball_geometry = new THREE.CircleGeometry(ballStruct.radius);
var ball_material = new THREE.MeshBasicMaterial({ color: ballStruct.color });
var ball = new THREE.Mesh(ball_geometry, ball_material);
scene.add(paddle, ball);
camera.position.z = 7;
// _____________________________________
// |**** GENERATE MAP 		  **** |
// ------------------------------------_ 
for (var i = 0; i <= number_of_bricks - 1; i++) {
    var brick_geometry = new THREE.BoxGeometry(1, 0.5, 0);
    var brick_mesh = new THREE.MeshBasicMaterial({ color: MapGen.brick1.color });
    var brick = new THREE.Mesh(brick_geometry, brick_mesh);
    brick.name = brick_map[i].id,
        brick.position.x = brick_map[i].x;
    brick.position.y = brick_map[i].y;
    scene.add(brick);
}
// _____________________________________
// |**** PADDLE MOVEMENT FUNCTION **** |
// ------------------------------------_ 
// PLAYER INPUT 
// keyup === FALSE , keydown === TRUE
var left_dir = {
    code: 65,
    is_down: false,
    last_pressed: false
};
var right_dir = {
    code: 68,
    is_down: false,
    last_pressed: false
};
function log_event_down(e) {
    if (e.keyCode === left_dir.code) {
        left_dir.is_down = true;
        left_dir.last_pressed = true;
        right_dir.last_pressed = false;
    }
    if (e.keyCode === right_dir.code) {
        right_dir.is_down = true;
        right_dir.last_pressed = true;
        left_dir.last_pressed = false;
    }
}
function log_event_up(e) {
    if (e.keyCode === left_dir.code) {
        left_dir.is_down = false;
        if (right_dir.is_down) {
            right_dir.last_pressed = true;
        }
    }
    if (e.keyCode === right_dir.code) {
        right_dir.is_down = false;
        if (left_dir.is_down) {
            left_dir.last_pressed = true;
        }
    }
}
function directionManager() {
    var direction;
    if ((left_dir.is_down) && (left_dir.last_pressed)) {
        direction = -1;
    }
    if ((right_dir.is_down) && (right_dir.last_pressed)) {
        direction = 1;
    }
    if ((left_dir.is_down) && (right_dir.is_down)) {
        if (left_dir.last_pressed) {
            direction = -1;
        }
        if (right_dir.last_pressed) {
            direction = 1;
        }
    }
    return direction;
}
window.addEventListener("keydown", function (e) { log_event_down(e); });
window.addEventListener("keyup", function (e) { log_event_up(e); });
//const directionManager = (m) => {
//	let direction
//	if 	((m === 65) || (m===97)) { direction = -1 }
//	else if ((m === 68) || (m ===100)){ direction =  1 }
//	else	           { direction =  0 }
//	return direction
//}
var paddle_pos_y = -3;
var Paddle_step = 0.2;
var paddleLimitManager = function (x, dir) {
    var Allowed_to_move = true;
    var left_limit = (x - paddleStruct.width / 2 - Paddle_step < Game_box.left_wall);
    var right_limit = (x + paddleStruct.width / 2 + Paddle_step > Game_box.right_wall);
    if ((left_limit) && (dir === -1)) {
        Allowed_to_move = false;
    }
    if ((right_limit) && (dir === 1)) {
        Allowed_to_move = false;
    }
    return Allowed_to_move;
};
var paddleMove = function (paddle_pos_x) {
    var new_paddle_pos_x;
    var dir = directionManager();
    if (paddleLimitManager(paddle_pos_x, dir)) {
        if (dir === 1) {
            new_paddle_pos_x = paddle_pos_x + Paddle_step;
        }
        else if (dir == -1) {
            new_paddle_pos_x = paddle_pos_x - Paddle_step;
        }
        else {
            new_paddle_pos_x = paddle_pos_x;
        }
        return new_paddle_pos_x;
    }
    return paddle_pos_x;
};
var update_paddle = function () {
    paddle.position.y = paddle_pos_y;
    paddle.position.x = paddleMove(paddle.position.x);
};
// __________________________________________________
// |**** BALL MOVEMENT FUNCTION AND BRICK REMOVER * |
// -------------------------------------------------- 
var Ball_step = 0.1;
var init_velocity = -Ball_step;
var currentVelocity = {
    velocity_x: 0,
    velocity_y: init_velocity
};
var reverse_velocity = function (init_velocity) {
    return (-1) * init_velocity;
};
// BRICK MAP = [ brick_id,x,y,width,height, color,exposed,points,alive]
function remove_item_from_array(item_id, arr) {
    var idx = arr.findIndex(function (obj, i) {
        if (i === void 0) { i = 0; }
        if (obj.id !== item_id) {
            i += 1;
        }
        else if (arr.length === 1) {
            return 0;
        }
        else {
            return i;
        }
    });
    if ((idx > -1) && (arr.length > -1)) {
        arr.splice(idx, 1);
    }
    return arr;
}
function destroy_brick(brick, brick_map) {
    var obj = scene.getObjectByName(brick.id);
    var new_objects = remove_item_from_array(brick.name, brick_map);
    scene.remove(obj);
    return new_objects;
}
function tick(paddle_position_x, ball_position_x, ball_position_y, brick_map) {
    // PADDLE AND WALLS
    if (ball_position_y <= paddle_pos_y + 2 * Ball_step) {
        if ((ball_position_x <= paddle_position_x + paddleStruct.width / 2) &&
            (ball_position_x >= paddle_position_x - paddleStruct.width / 2) &&
            (ball_position_y >= paddle_pos_y - paddleStruct.height / 2)) {
            ball_position_y += Ball_step;
            console.log("paddleHIT");
            currentVelocity.velocity_y = Ball_step;
            if (ball_position_x <= paddle_position_x) {
                currentVelocity.velocity_x = -Ball_step;
            }
            else {
                currentVelocity.velocity_x = Ball_step;
            }
        }
        if (ball_position_y <= Game_box.bottom_wall) {
            console.log("LOSE_GAME");
            currentVelocity.velocity_y = 0;
            Game_end();
        }
    }
    if (ball_position_y >= Game_box.top_wall - 2 * Ball_step) {
        console.log("TOP");
        currentVelocity.velocity_y = -Ball_step;
    }
    if (ball_position_x >= Game_box.right_wall) {
        console.log("RIGHT");
        currentVelocity.velocity_x = -Ball_step;
    }
    if (ball_position_x <= Game_box.left_wall) {
        console.log("LEFT");
        currentVelocity.velocity_x = Ball_step;
    }
    // BRICK HIT
    for (var i in brick_map) {
        var brick = brick_map[i];
        if (brick.alive) {
            console.log(brick);
            if (ball_position_y >= brick.y - Ball_step / 2) {
                if ((ball_position_x >= brick.x - brick.width / 2) && (ball_position_x <= brick.x + brick.width / 2)) {
                    console.log("{brick_id} KILLED");
                    currentVelocity.velocity_y = (-1) * currentVelocity.velocity_y;
                    destroy_brick(brick, brick.brick_id);
                }
            }
        }
    }
    var new_ball_pos_x = ball_position_x + currentVelocity.velocity_x;
    var new_ball_pos_y = ball_position_y + currentVelocity.velocity_y;
    return {
        ball_x: new_ball_pos_x,
        ball_y: new_ball_pos_y
    };
}
var update_ball = function () {
    ball.position.x = tick(paddle.position.x, ball.position.x, ball.position.y, brick_map).ball_x;
    ball.position.y = tick(paddle.position.x, ball.position.x, ball.position.y, brick_map).ball_y;
};
// ***********************************************************************
// RUN THE LOOP
function game_loop() {
    update_paddle();
    update_ball();
    //update_bricks(brick_map);
}
function animate() {
    game_loop();
    render.render(scene, camera);
}
function Play() {
    render.setAnimationLoop(animate);
}
