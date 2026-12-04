import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(10, 20, 10);
scene.add(light);

scene.add(new THREE.AmbientLight(0xffffff, 1));

// BLUE GOAL
const blueGoal = new THREE.Mesh(
  new THREE.BoxGeometry(12, 6, 1),
  new THREE.MeshLambertMaterial({ color: 0x0000ff })
);

blueGoal.position.set(0, 3, -25);
scene.add(blueGoal);

// RED GOAL
const redGoal = new THREE.Mesh(
  new THREE.BoxGeometry(12, 6, 1),
  new THREE.MeshLambertMaterial({ color: 0xff0000 })
);

redGoal.position.set(0, 3, 25);
scene.add(redGoal);


const car = new THREE.Mesh(
  new THREE.BoxGeometry(3, 1.2, 5),
  new THREE.MeshLambertMaterial({ color: 0xff0000 })
);

car.position.y = 1;
scene.add(car);

const ball = new THREE.Mesh(
  new THREE.SphereGeometry(1.5, 32, 32),
  new THREE.MeshLambertMaterial({ color: 0xffffff })
);

ball.position.set(0, 1.5, 0);
scene.add(ball);

const keys = {};

let velocityY = 0;
let grounded = true;

let ballVel = new THREE.Vector3();

let blueScore = 0;
let redScore = 0;

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

 function resetBall() {
  ball.position.set(
    car.position.x,
    1.5,
    car.position.z - 8
  );

  ballVel.set(0, 0, 0);
}

}

function updateScore() {
  document.getElementById("hud").innerText =
    `Blue ${blueScore} : ${redScore} Red`;
}

function animate() {
  requestAnimationFrame(animate);

  let speed = 0.18;

  if (keys["shift"]) speed = 0.35;

  if (keys["w"]) car.position.z -= speed;
  if (keys["s"]) car.position.z += speed;
  if (keys["a"]) car.position.x -= speed;
  if (keys["d"]) car.position.x += speed;

  if (keys[" "] && grounded) {
    velocityY = 0.32;
    grounded = false;
  }

  velocityY -= 0.015;
  car.position.y += velocityY;

  if (car.position.y <= 1) {
    car.position.y = 1;
    velocityY = 0;
    grounded = true;
  }

  const dist = car.position.distanceTo(ball.position);

  if (dist < 3.5) {
    const force = new THREE.Vector3()
      .subVectors(ball.position, car.position)
      .normalize()
      .multiplyScalar(0.25);

    ballVel.add(force);
  }

  ball.position.add(ballVel);

  ballVel.multiplyScalar(0.99);

  if (ball.position.x > 39 || ball.position.x < -39)
    ballVel.x *= -1;

  if (ball.position.z > 24 || ball.position.z < -24)
    ballVel.z *= -1;

  if (ball.position.z < -25) {
    blueScore++;
    updateScore();
    resetBall();
  }

  if (ball.position.z > 25) {
    redScore++;
    updateScore();
    resetBall();
  }

  camera.position.set(
    car.position.x,
    car.position.y + 8,
    car.position.z + 12
  );

  camera.lookAt(car.position);

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
