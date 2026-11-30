# Waves on a string

## 1. A force balance

Model a flexible uniform string under constant tension $T$ with mass per unit length $\mu$. A length $dx$ has mass $\mu\,dx$. If transverse slopes are small, the difference of vertical tension components is $T[y_x(x+dx,t)-y_x(x,t)]$. Divide Newton's law by $dx$ and take the limit to get $\mu y_{tt}=T y_{xx}$. We neglect gravity, damping, bending stiffness, and changes of tension due to stretching. The speed $c=\sqrt{T/\mu}$ has units of length per time.

## 2. Two families of characteristics

For constant $c$, $(\partial_t-c\partial_x)(\partial_t+c\partial_x)y=0$. Equivalently introduce $\xi=x-ct$, $\eta=x+ct$ and obtain $y_{\xi\eta}=0$. Integrating gives $y=F(\xi)+G(\eta)$, where $F$ travels right and $G$ left. On an infinite line, initial displacement $h$ and zero initial velocity give $y=[h(x-ct)+h(x+ct)]/2$. Differentiating the two terms confirms the initial velocity cancels.

## 3. Boundaries by reflection

For fixed ends at $0$ and $L$ extend $h$ oddly about both endpoints, producing a function of period $2L$. Its two translating copies always cancel at the ends. At a free end the transverse force vanishes, so $y_x=0$ holds to linear order. An even reflection enforces this condition. A reflected displacement pulse changes sign at the fixed end and retains its sign at the free end.

## 4. Standing modes

Seek $y=X(x)q(t)$, giving $X''+k^2X=0$ and $q''+c^2k^2q=0$. Fixed endpoints force $X_n=\sin(n\pi x/L)$ with positive integer $n$, hence $f_n=nc/(2L)$. Orthogonality follows by integrating the product of sines or subtracting their eigenvalue equations and integrating by parts. Initial displacement gives $q_n(0)=(2/L)\int_0^L h(x)X_n(x)\,dx$. Initial velocity supplies $\dot q_n(0)$ by the same projection.

## 5. A triangular pluck

Measure position in units of length and set the peak height to one at $0<a<1$. Then $h=x/a$ to the left and $h=(1-x)/(1-a)$ to the right. Integrate the two straight pieces against $\sin(n\pi x)$ by parts. Endpoint contributions from $h$ cancel, and the jump in slope at $a$ gives $q_n(0)=2\sin(n\pi a)/[a(1-a)(n\pi)^2]$. With a quiet release each coefficient then acquires a factor $\cos(n\pi ct/L)$. A midpoint pluck therefore excites only odd harmonics.

## 6. Energy travels

Multiply the equation by $y_t$. The product rule gives $\partial_t e+\partial_x P=0$ with energy per length $e=(\mu y_t^2+T y_x^2)/2$ and power to the right $P=-T y_x y_t$. For a right-moving pulse, $y_t=-cy_x$ and $P=Tc\,y_x^2\ge0$. At an ideal fixed end $y_t=0$, so no energy crosses it even though there can be a force on the support.

## 7. A change of string

Join two uniform strings under the same tension with a negligible junction mass. Match displacement and transverse force $Ty_x$. With impedances $Z_i=T/c_i=\sqrt{T\mu_i}$, the reflected and transmitted displacement amplitudes relative to the incident amplitude are $r=(Z_1-Z_2)/(Z_1+Z_2)$ and $t=1+r$. These follow from $1+r=t$ and $Z_1(1-r)=Z_2t$. The outgoing power fractions obey $r^2+(Z_2/Z_1)t^2=1$ for real positive impedances.

## 8. A dispersive chain

A discretized string with spacing $b$ and point mass $\mu b$ obeys $\ddot y_j=c^2(y_{j+1}-2y_j+y_{j-1})/b^2$. Substitute $e^{i(kjb-\omega t)}$ to get $\omega^2=4c^2\sin^2(kb/2)/b^2$. For $0<kb<\pi$, the group speed $d\omega/dk=c\cos(kb/2)$ differs from phase speed $\omega/k$. For long wavelengths both approach $c$. Variation of group speed across a pulse spectrum causes spreading.

## 9. Check the motion independently

In length and crossing-time units, a quiet pluck at $a=1/3$ has first coefficient $0.789720$ and third coefficient zero. The NumPy script integrates the triangle and compares four coefficients with their formula. Separately it steps the finite-difference wave equation using fixed endpoint values. At half a crossing time the result agrees with the odd-extension solution to within $10^{-9}$ on this grid. The calculation uses a Courant ratio of one, for which characteristics advance one grid interval per step.

## 12. Connections

<Ref to="physics/mechanics/oscillators">Oscillators</Ref> gives the time evolution of each normal mode. <Ref to="math/ode/pde-basics">PDE basics</Ref> develops separation of variables and boundary conditions.

## Further reading

French, *Vibrations and Waves*, develops the travelling and normal-mode descriptions. Feynman, Leighton and Sands show how mode amplitudes encode the initial conditions of coupled oscillators. [The Feynman Lectures, volume I, chapter 49](https://www.feynmanlectures.caltech.edu/I_49.html)
