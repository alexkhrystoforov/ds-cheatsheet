6. 3D VISION & GEOMETRY

3D Reconstruction
SfM (Structure from Motion) + Bundle Adjustment
Estimate 3D locations via triangulation
Visual odometry - траектория камеры
PnP (Perspective-n-Point)
solvePnP - дает положение камеры (R, t)
Зная 3D точки и их 2D проекции → 6 DoF
RANSAC
Random Sample Consensus - для outliers
Берем рандомно 2 точки
Смотрим сколько точек на прямой
Выбираем модель с max inliers
Repeat
Rotations
Quaternions - 1 real + 3 imaginary axes
Euler Angles: minimal 3 params, but singularities
Roll Pitch Yaw - fixed frame
Transformations
Homogeneous Transformation - rigid body, T^-1 ≠ T^T
Euclidean - rigid
Homography - projection matrix для плоскости
Projective warp - параллельные теряют параллельность
Affine - параллельные остаются параллельными
Photogrammetry
Estimation of geometry from images
Contact-free sensing
Point Clouds
ICP - Iterative Closest Point registration
Filtering, downsampling, segmentation, normals
