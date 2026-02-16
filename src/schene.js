"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Play = Play;
var THREE = require("three");
var MapGen = require("./Brick_map.ts");
var util = require("./util.ts");
// TODO : *** BRICKS ***
// TODO: MAKE Physics more precise
// TODO: CHANGE VELOCITY_X when BRICK STRIKE FROM LEFT OR RIGHT 
// TODO: 5 Distinct areas of paddle hit left , mid-left , mid , mid-right , right with vel 2,1,0,1,2
//	 TODO :: MAKE A BRICK GEOMETRY 
//	 TODO :: MAKE A MATERIAL THAT HAS DISTINCT EDGES ...
//	 TODO :: MAKE A SERIES OF BRICKMESHSES according to brick map
var scene = new THREE.Scene();
var camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
var render = new THREE.WebGLRenderer();
var lvl = 1;
var TheMAP = MapGen.Generate_map(lvl);
var brick_map = TheMAP.map_lvl;
var number_of_bricks = TheMAP.num_tot;
console.log(brick_map);
// _______________________________________________
// |**** GENERATE MAP (ARRAY OF BRICK OBJECTS **** |
// ----------------------------------------------- 
// _______________________________________________
// |**** 	GENERATE SCENE 		    **** |
// ----------------------------------------------- 
render.setSize(window.innerWidth / 2, window.innerHeight / 2);
document.body.appendChild(render.domElement);
var paddle_geometry = new THREE.BoxGeometry(util.paddleStruct.width, util.paddleStruct.height, util.paddleStruct.depth);
var paddle_material = new THREE.MeshBasicMaterial({ color: util.paddleStruct.color });
var paddle = new THREE.Mesh(paddle_geometry, paddle_material);
var ball_geometry = new THREE.CircleGeometry(util.ballStruct.radius);
var ball_material = new THREE.MeshBasicMaterial({ color: util.ballStruct.color });
var ball = new THREE.Mesh(ball_geometry, ball_material);
scene.add(paddle, ball);
camera.position.z = 7;
// _____________________________________
// |**** GENERATE MAP 		  **** |
// ------------------------------------_ 
for (var i = 0; i <= number_of_bricks; i++) {
    var brick_geometry = new THREE.BoxGeometry(1, 0.5, 0);
    var brick_mesh = new THREE.MeshBasicMaterial({ color: util.brick1.color });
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
    var left_limit = (x - util.paddleStruct.width / 2 - Paddle_step < util.Game_box.left_wall);
    var right_limit = (x + util.paddleStruct.width / 2 + Paddle_step > util.Game_box.right_wall);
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
function clear_brick(br_id, arr) {
    var obj = scene.getObjectByName(br_id);
    var new_objects = remove_item_from_array(br_id, arr);
    scene.remove(obj);
    return new_objects;
}
function destroy_brick(br) {
    br.alive = false;
}
function paddle_manager(paddle_position_x, ball_position_x, ball_position_y) {
    var fifth = util.paddleStruct.width / 5;
    if ((ball_position_x <= paddle_position_x + util.paddleStruct.width / 2) &&
        (ball_position_x >= paddle_position_x - util.paddleStruct.width / 2) &&
        (ball_position_y >= paddle_pos_y - util.paddleStruct.height / 2)) {
        ball_position_y += Ball_step;
        currentVelocity.velocity_y = Ball_step;
        if ((ball_position_x <= paddle_position_x) && (ball_position_x <= paddle_position_x - 1.5 * fifth)) {
            currentVelocity.velocity_x = -2 * Ball_step;
        }
        if ((ball_position_x <= paddle_position_x + 0.5 * fifth) && (ball_position_x >= paddle_position_x - 0.5 * fifth)) {
            currentVelocity.velocity_x = 0;
        }
        if ((ball_position_x <= paddle_position_x - 0.5 * fifth) && (ball_position_x >= paddle_position_x - 1.5 * fifth)) {
            currentVelocity.velocity_x = -Ball_step;
        }
        if ((ball_position_x >= paddle_position_x) && (ball_position_x >= paddle_position_x + 1.5 * fifth)) {
            currentVelocity.velocity_x = 2 * Ball_step;
        }
        if ((ball_position_x >= paddle_position_x + 0.5 * fifth) && (ball_position_x <= paddle_position_x + 1.5 * fifth)) {
            currentVelocity.velocity_x = Ball_step;
        }
    }
}
function brick_manager(br, ballx, bally) {
    if ((ballx >= br.x - 0.5 * br.width) && (ballx <= br.x + 0.5 * br.width)) {
        if ((bally >= br.y - 2 * Ball_step) && (bally <= br.y + 2 * Ball_step)) {
            if (currentVelocity.velocity_y >= 0) {
                currentVelocity.velocity_y = -Ball_step;
            }
            else {
                currentVelocity.velocity_y = Ball_step;
            }
            if ((ballx >= br.x - 0.5 * br.width) && (ballx <= br.x)) {
                currentVelocity.velocity_x = -Ball_step;
            }
            if ((ballx <= br.x + 0.5 * br.width) && (ballx > br.x)) {
                currentVelocity.velocity_x = Ball_step;
            }
            destroy_brick(br);
        }
    }
}
function tick(paddle_position_x, ball_position_x, ball_position_y, brick_map) {
    // PADDLE AND WALLS
    if (ball_position_y <= paddle_pos_y + 2 * Ball_step) {
        paddle_manager(paddle_position_x, ball_position_x, ball_position_y);
        if (ball_position_y <= util.Game_box.bottom_wall) {
            console.log("LOSE_GAME");
            currentVelocity.velocity_y = 0;
            Game_end();
        }
    }
    if (ball_position_y >= util.Game_box.top_wall - 2 * Ball_step) {
        console.log("TOP");
        currentVelocity.velocity_y = -Ball_step;
    }
    if (ball_position_x >= util.Game_box.right_wall) {
        console.log("RIGHT");
        currentVelocity.velocity_x = -Ball_step;
    }
    if (ball_position_x <= util.Game_box.left_wall) {
        console.log("LEFT");
        currentVelocity.velocity_x = Ball_step;
    }
    // BRICK HIT
    for (var i in brick_map) {
        var brick = brick_map[i];
        if (brick.alive) {
            brick_manager(brick, ball_position_x, ball_position_y);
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
    var mm = tick(paddle.position.x, ball.position.x, ball.position.y, brick_map);
    ball.position.x = mm.ball_x;
    ball.position.y = mm.ball_y;
};
var update_bricks = function (brick_map) {
    for (var x in brick_map) {
        if (brick_map[x].alive === false) {
            brick_map = clear_brick(brick_map[x].id, brick_map);
        }
    }
};
// ***********************************************************************
// RUN THE LOOP
function game_loop() {
    update_paddle();
    update_ball();
    update_bricks(brick_map);
}
function animate() {
    game_loop();
    render.render(scene, camera);
}
function Play() {
    render.setAnimationLoop(animate);
}
