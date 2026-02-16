'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.Generate_map = Generate_map;
var util = require("./util.ts");
var brick_map = [];
var brick_structure = [2, 5, 5, 5, 5, 5, 5, 5, 5, 2]; /// IMPORTANT , always  APPEND a [1 , in the begining ;
var total_bricks = function (arr) {
    var sum = 0;
    for (var i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    return sum;
};
var addSpecialBrick = function (lvl) {
    brick_structure.unshift(1);
    return brick_structure;
};
function get_map_from_lvl(lvl) {
    brick_structure = addSpecialBrick(lvl);
    var start_x = util.Game_box.left_wall;
    var id = 0;
    for (var col = 0; col <= brick_structure.length; col++) {
        var start_y = util.Game_box.top_wall;
        for (var br = 1; br <= brick_structure[col]; br++) {
            var brick = {
                id: 0,
                x: 0,
                y: 0,
                width: 1,
                height: 0.5,
                type_brick: util.brick1,
                alive: true
            };
            brick.id = id;
            if (brick.id === 0) {
                brick.x = 99999;
                brick.y = 99999;
            }
            else {
                brick.x = start_x + (col * brick.width);
                brick.y = start_y;
                start_y -= brick.height;
            }
            id += 1;
            brick_map.push(brick);
        }
    }
    if (id !== total_bricks(brick_structure)) {
        console.log("IAMWITHSTUPID");
        SKASE();
    }
    return brick_map;
}
function Generate_map(lvl) {
    return {
        map_lvl: get_map_from_lvl(lvl),
        num_tot: total_bricks(brick_structure) - 1
    };
}
