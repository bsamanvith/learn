# Electromagnetic waves and energy

## 1. Two curl equations

In source-free vacuum $\nabla\times\mathbf E=-\partial_t\mathbf B$ and $\nabla\times\mathbf B=\mu_0\epsilon_0\partial_t\mathbf E$, with both divergences zero. Take the curl of the first and use $\nabla\times(\nabla\times\mathbf E)=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E$. This gives $\nabla^2\mathbf E=c^{-2}\partial_t^2\mathbf E$ with $c^{-2}=\mu_0\epsilon_0$. The same steps give a wave equation for $\mathbf B$.

## 2. A travelling solution

Use fields proportional to $\exp[i(\mathbf k\cdot\mathbf r-\omega t)]$. The wave equation gives $\omega^2=c^2|\mathbf k|^2$. The divergence equations require $\mathbf k\cdot\mathbf E=\mathbf k\cdot\mathbf B=0$. Faraday’s law then gives $\mathbf B=(\mathbf k\times\mathbf E)/\omega$. In a positive-frequency single travelling plane wave the fields are transverse, related by a spatial rotation and amplitude factor $1/c$.

## 3. Local energy balance

Take the electric dot product with Ampère–Maxwell’s law and the magnetic dot product with Faraday’s law. The identity $\nabla\cdot(\mathbf E\times\mathbf B)=\mathbf B\cdot\nabla\times\mathbf E-\mathbf E\cdot\nabla\times\mathbf B$ groups the curl terms. The result is $\partial_tu+\nabla\cdot\mathbf S=-\mathbf J\cdot\mathbf E$, with $u=\epsilon_0E^2/2+B^2/(2\mu_0)$ and $\mathbf S=\mathbf E\times\mathbf B/\mu_0$. Positive work on charges draws energy from the fields.

## 4. Intensity

For a unidirectional plane wave the electric and magnetic terms in $u$ are equal. Hence $\mathbf S=cu\,\hat{\mathbf k}$. If the electric field has peak amplitude $E_0$ and sinusoidal time dependence then $I=\langle S\rangle=c\epsilon_0 E_0^2/2$. Using RMS electric field removes the factor of one half. Intensity is a time average, while signed instantaneous flux can vary in space and time.

## 5. Counterpropagating fields

Set $a=\cos(kx-\omega t)$ and $b=\beta\cos(kx+\omega t)$. With matching electric polarization, $E/E_0=a+b$ and $cB/E_0=a-b$ for the signed transverse components. In reference units $\epsilon_0E_0^2$ for energy and $c\epsilon_0E_0^2$ for flux, this gives $u'=a^2+b^2$ and $S'=a^2-b^2$. The interference terms cancel between the two squared energy contributions. The signs of the two transported powers differ.

## 6. Mean and instantaneous transport

At fixed position the period means are $\langle u'\rangle=(1+\beta^2)/2$ and $\langle S'\rangle=(1-\beta^2)/2$. For $\beta=0.5$ the script obtains $0.625$ and $0.375$. At $\beta=1$ the electric field is $2E_0\cos kx\cos\omega t$ and the magnetic field is proportional to $\sin kx\sin\omega t$. The period-mean flux is zero everywhere, but in general energy moves locally during each cycle.

## 7. Momentum

Vacuum electromagnetic momentum density is $\mathbf g=\mathbf S/c^2$. A pulse of plane radiation with energy $U$ therefore carries momentum $U/c$ along its direction. This relates a pulse's total momentum to its energy. Pressure concerns momentum transferred per area per time and requires specifying how the surface interacts with the wave.

## 8. Push on a surface

Under normal incidence on a resting ideal absorber, radiation pressure is $p=I/c$. At a perfect mirror each returning pulse reverses longitudinal momentum, so $p=2I/c$. For intensity $100$ watts per square metre the script gives approximately $3.335641\times10^{-7}$ Pa and $6.671282\times10^{-7}$ Pa respectively. Solar sails exploit sustained momentum transfer over large areas. An absorptive or oblique surface needs its own momentum balance.

## 9. Consistency checks

The script independently samples both fields throughout a wavelength and period. It forms energy and flux from the total fields and checks the analytic period means at every sampled position. In the explorer $|\beta|\le1$, so the period-mean flux is never negative. Instantaneous flux can be negative where the returning magnetic and electric field components dominate. An energy density remains nonnegative because it is a sum of squares.

## 12. Connections

<Ref to="physics/em/maxwell">Maxwell’s equations</Ref> supplies the curl and divergence laws. <Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> introduces counterpropagation and standing waves.

## Further reading

Griffiths treats energy conservation and momentum flow in electromagnetic waves. Feynman derives field momentum and flux in vacuum. [Field energy and field momentum](https://www.feynmanlectures.caltech.edu/II_27.html)
