// Source for scripts/vendor/gltf-meshopt.iife.js (rebuild: see scripts/vendor/README.md).
// GLTFLoader + MeshoptDecoder from three r160, using the game's own THREE (window.__HT_THREE).
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
window.__HT_GLTF = {GLTFLoader, MeshoptDecoder};
