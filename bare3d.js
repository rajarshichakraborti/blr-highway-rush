'use strict';
// Adapted from Mithi's @mithi/bare-minimum-3d 0.4.0 as used in hello-3d-world.
// https://github.com/mithi/bare-minimum-3d/tree/f938cc6baa8ff38a7cec438c73d1f9723394dbdd
// Apache-2.0. See bare3d-license.txt. Selected src/geometry.ts, src/utils.ts
// and src/vector.ts bundled as a classic script. Vector methods moved to the
// prototype to reduce per-frame allocations on mobile.
const bare3D = /* @__PURE__ */ (() => {
  const radians = (thetaDegrees) => thetaDegrees * Math.PI / 180;
  const _returnSinAndCosine = (theta) => [
    Math.sin(radians(theta)),
    Math.cos(radians(theta))
  ];
  const uniform4x4matrix = (d) => [
    [d, d, d, d],
    [d, d, d, d],
    [d, d, d, d],
    [d, d, d, d]
  ];
  const multiply4x4matrix = (mA, mB) => {
    let rM = uniform4x4matrix(0);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        rM[i][j] = mA[i][0] * mB[0][j] + mA[i][1] * mB[1][j] + mA[i][2] * mB[2][j] + mA[i][3] * mB[3][j];
      }
    }
    return rM;
  };
  const rotateXYZmatrix = (euler) => {
    const [sx, cx] = _returnSinAndCosine(euler.x);
    const [sy, cy] = _returnSinAndCosine(euler.y);
    const [sz, cz] = _returnSinAndCosine(euler.z);
    return [
      [cy * cz, -sz * cy, sy, 0],
      [sx * sy * cz + sz * cx, -sx * sy * sz + cx * cz, -sx * cy, 0],
      [sx * sz - sy * cx * cz, sx * cz + sy * sz * cx, cx * cy, 0],
      [0, 0, 0, 1]
    ];
  };
  const getWorldWrtCameraMatrix = (offset, euler) => {
    const r = rotateXYZmatrix(euler);
    const t = offset;
    return [
      [r[0][0], r[1][0], r[2][0], -t.x],
      [r[0][1], r[1][1], r[2][1], -t.y],
      [r[0][2], r[1][2], r[2][2], -t.z],
      [0, 0, 0, 1]
    ];
  };
  class Vector {
    x = 0;
    y = 0;
    z = 0;
    name = "no-name-vector";
    constructor(x, y, z, name) {
      this.x = x;
      this.y = y;
      this.z = z;
      this.name = name;
    }
    transform(tM) {
      const [r0, r1, r2] = tM;
      const [r00, r01, r02, tx] = r0;
      const [r10, r11, r12, ty] = r1;
      const [r20, r21, r22, tz] = r2;
      const { x, y, z, name } = this;
      const x_ = x * r00 + y * r01 + z * r02 + tx;
      const y_ = x * r10 + y * r11 + z * r12 + ty;
      const z_ = x * r20 + y * r21 + z * r22 + tz;
      return new Vector(x_, y_, z_, name);
    }
    project(pC) {
      return new Vector(this.x / this.z * pC, this.y / this.z * pC, pC, this.name);
    }
    transformThenProject(tM, pC) {
      return this.transform(tM).project(pC);
    }
  }
  return { Vector, rotateXYZmatrix, multiply4x4matrix, getWorldWrtCameraMatrix };
})();
