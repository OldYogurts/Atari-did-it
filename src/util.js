"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.space = exports.ballStruct = exports.paddleStruct = exports.brick1 = exports.Game_box = void 0;
exports.Game_box = {
    width: 10,
    height: 10,
    left_wall: -5,
    right_wall: 5,
    top_wall: 5,
    bottom_wall: -5,
    color: 0x111111,
    boundary_color: 0xCFFF04
};
exports.brick1 = {
    color: 'red',
    points: 10,
    armor: 0
};
exports.paddleStruct = {
    width: 3,
    height: 0.2,
    depth: 0,
    color: 0xFFFFFF,
};
exports.ballStruct = {
    radius: 0.2,
    color: 0xFFFFFF,
};
exports.space = {
    mleft: -3.5,
    mright: 3.5
};
