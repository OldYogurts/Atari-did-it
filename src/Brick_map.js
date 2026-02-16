'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.brick1 = void 0;
exports.Generate_map = Generate_map;
exports.brick1 = {
    color: 'red',
    points: 10,
    armor: 0
};
var brick_map = [];
var brick_structure = [5, 5, 5, 5]; /// IMPORTANT , always  APPEND a [1 , in the begining ;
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
    var start_x = -4;
    var id = 0;
    for (var col = 0; col <= brick_structure.length; col++) {
        var start_y = 3;
        for (var br = 1; br <= brick_structure[col]; br++) {
            var brick = {
                id: 0,
                x: 0,
                y: 0,
                width: 1,
                height: 0.5,
                type_brick: exports.brick1,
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
