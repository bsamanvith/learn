# Exercises: batching and scheduling

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Unless a problem says otherwise, use the chapter's 8B model ($N_\text{matmul} = 7.505$B, 16-bit weights $W = 15.01$ GB, KV cache $\kappa = 131{,}072$ bytes per token) on an 80 GB H100 ($\pi = 989$ TFLOP/s, $\beta = 3.35$ TB/s), with 5 GB reserved for workspace.

### BS.1 🟢 Harmonic waste
Compute static batching's slot utilisation $1/H_B$ for $B = 4$, 16 and 64 with exponential output lengths. Roughly how large must $B$ be for the utilisation to fall below 10%?

### BS.2 🟢 Little's law
A chat service receives 50 requests per second and each takes 12 s from arrival to last token. How many requests are in flight on average? If each holds a 2,048-token cache of the 8B model, how many H100s are needed for the caches alone?

### BS.3 🟡 Four-bit weights
Redo the worked example with 4-bit weights (4.0 GB for the whole model, $W = 3.75$ GB for the matmul weights): find the latency limit at a 20 ms TPOT target, the memory limit at context 2,048, and say which binds. Is the step still bandwidth bound?

### BS.4 🟡 Light tails
Let output lengths be independent and uniform on $[0, n]$. Show that $\mathbb E[\max_i L_i] = nB/(B+1)$ and hence that static batching's utilisation is $(B+1)/(2B)$. Why does it not fall to zero as $B\to\infty$, unlike the exponential case?

### BS.5 🟣 Exponential order statistics
Prove Theorem 2 carefully: show that the spacings $L_{(j)} - L_{(j-1)}$ of $B$ independent exponentials of mean $m$ are independent exponentials of mean $m/(B-j+1)$. Deduce $\operatorname{Var}[\max_i L_i] = m^2\sum_{k=1}^B 1/k^2$, and show that it stays bounded as $B\to\infty$.

### BS.6 🟣 Little's law
Prove Little's law for a system that starts and ends empty over $[0, T]$: show that $\int_0^T N(s)\,ds = \sum_k W_k$ exactly, and deduce $\bar L = \bar\lambda\,\bar W$ for the empirical averages. Then explain what extra condition the infinite-horizon version needs.

### BS.7 🟣 The M/M/1 tail
In the M/M/1 queue with first-come-first-served service, show that an arriving request's time in the system is exponential with rate $\mu - \lambda$. (Hint: an arrival sees $n$ in the system with probability $(1-\rho)\rho^n$, and then waits for $n+1$ exponential services.) What is the 90th percentile at $\rho = 0.8$ with $\mu = 1$?

### BS.8 🟡 The cost of a stall
An 8,192-token prompt joins 64 sequences decoding at context 2,048. Compute the step time if it is prefilled in one step, and if it is chunked into 256-token pieces. What are the new request's TTFT in each case (ignoring queueing), and what does each decoding user see?

### BS.9 🔴 The largest free chunk
Including the cache reads, find the largest chunk $c$ that can be added to a step of $B$ decodes at context $t$ without making the step slower. Evaluate it for $B = 64$, $t = 2048$. Why is it larger than $n^* - B = 231$?

### BS.10 🔴 Sizing a disaggregated deployment
Requests arrive at 20 per second, each with a 2,000-token prompt and a 250-token answer. Prefill runs on dedicated H100s (ignore attention FLOPs) and decode on others. How many prefill GPUs are needed to keep their load below 70%? For one decode GPU, use Little's law to find the steady-state batch $B$ and the TPOT. (The number of decoding sequences is $\lambda$ times the decode time per request, which depends on $B$.)

### BS.11 🔁 Quantising the cache
In the long-context faded example (context 16,384, memory binds at 27 sequences), store the KV cache in 8 bits instead of 16. What is the new batch, the new step time and the new throughput? Explain why the step time hardly changes.

### BS.12 💻 Scheduling order
Modify the server simulation in `code/batching-and-scheduling.py` so that prompt lengths are drawn from $\{256, 4096\}$ with equal probability, and compare first-come-first-served admission with shortest-prompt-first. Report mean and 90th-percentile TTFT for each class at 70% and 90% of capacity. Which class does shortest-first hurt, and by how much?

### BS.13 🔴 Static batching's latency
With exponential lengths of mean $m$, show that under static batching every request in a batch finishes, in expectation, at $mH_B$ after the batch starts, while under continuous batching with free slots a request finishes after its own length, $m$ in expectation. What is the expected excess latency of a request that happens to be the shortest in its batch?

## Solutions

<details><summary>BS.1</summary>

$H_4 = 2.083$, $H_{16} = 3.381$, $H_{64} = 4.744$, so the utilisations are 0.48, 0.30 and 0.21. Utilisation below 10% needs $H_B > 10$, i.e. $\ln B + 0.577 > 10$, so $B > e^{9.42} \approx 12{,}400$. The decline is slow, but even modest batches waste most of their slots.
</details>

<details><summary>BS.2</summary>

$L = \lambda W = 50\times12 = 600$ requests. Each cache is $2048\times131{,}072 = 268$ MB, so 600 hold 161 GB. Each H100 has $80 - 16.06 - 5 = 58.9$ GB free, so at least $\lceil 161/58.9\rceil = 3$ GPUs, before any headroom for variation in the number in flight.
</details>

<details><summary>BS.3</summary>

The fixed read is $3.75/3.35 = 1.12$ ms. The latency limit is $B \le (20 - 1.12)/0.0801 = 235$. Free memory is $80 - 4.0 - 5 = 71.0$ GB, which holds $\lfloor71.0/0.268\rfloor = 264$ caches. Latency binds at 235. At $B = 235$ the FLOP time is $2\times7.505\times10^9\times235/989\times10^{12} = 3.6$ ms, far below the 20 ms bandwidth time, so the step is still bandwidth bound. Quantising the weights helps far more at short context than long: the cache reads dominate either way.
</details>

<details><summary>BS.4</summary>

$P(\max_i L_i \le x) = (x/n)^B$, so $\mathbb E[\max] = \int_0^n \left(1 - (x/n)^B\right)dx = n - n/(B+1) = nB/(B+1)$. The mean length is $n/2$, so $U_B = (n/2)/(nB/(B+1)) = (B+1)/(2B) \to 1/2$. The maximum of a bounded distribution can't exceed $n$, which is only twice the mean; the exponential's unbounded tail lets the maximum grow like $m\ln B$.
</details>

<details><summary>BS.5</summary>

At time $L_{(j-1)}$, $B - j + 1$ requests remain. By memorylessness each remaining length minus $L_{(j-1)}$ is exponential of mean $m$, independent of everything before, so the next spacing is the minimum of $B-j+1$ independent exponentials: exponential of rate $(B-j+1)/m$, and independent of earlier spacings. Hence $\max_i L_i = \sum_{j=1}^B S_j$ with independent $S_j$ of mean $m/(B-j+1)$ and variance $m^2/(B-j+1)^2$. Summing, $\mathbb E = mH_B$ and $\operatorname{Var} = m^2\sum_{k=1}^B 1/k^2 \le m^2\pi^2/6$. The maximum grows like $m\ln B$ while its spread stays of order $m$: the waste is predictable, not just bad luck.
</details>

<details><summary>BS.6</summary>

Write $N(s) = \sum_k \mathbf 1[a_k \le s \lt d_k]$ for arrival and departure times $a_k, d_k$. Integrating, $\int_0^T N(s)\,ds = \sum_k (d_k - a_k) = \sum_k W_k$, because every item that arrives in $[0,T]$ also leaves by $T$. With $n$ items, divide by $T$: $\frac1T\int_0^T N = \frac nT\cdot\frac1n\sum_k W_k$, which is $\bar L = \bar\lambda\bar W$. For the infinite horizon one needs the limits $\lambda = \lim n(T)/T$ and $W = \lim \frac1n\sum W_k$ to exist and be finite; then items in the system at time $T$ contribute $o(T)$ to the integral, and the sandwich argument in the text gives $L = \lambda W$.
</details>

<details><summary>BS.7</summary>

By PASTA (Poisson arrivals see time averages), an arrival finds $n$ in the system with probability $(1-\rho)\rho^n$. By memorylessness, it then waits for $n+1$ independent services of rate $\mu$ (the residual of the one in progress, the $n-1$ queued, and its own). A geometric number $n + 1$ of independent exponentials with $P(n+1 = k) = (1-\rho)\rho^{k-1}$ is exponential with rate $\mu(1-\rho) = \mu - \lambda$, as one can check with moment-generating functions: $\sum_k (1-\rho)\rho^{k-1}\left(\frac{\mu}{\mu - s}\right)^k = \frac{\mu - \lambda}{\mu - \lambda - s}$. The 90th percentile is $\ln 10/(\mu - \lambda) = 2.303/0.2 = 11.5$ service times, against a mean of 5.
</details>

<details><summary>BS.8</summary>

One step: $F = 2\times7.505\times10^9\times(8192 + 64) = 1.24\times10^{14}$ FLOPs, 125.3 ms, compute bound. Every decoding user sees a 125 ms gap, about 13 times their usual 9.6 ms TPOT. The new request's TTFT is 125 ms. Chunked into 32 pieces of 256, each step takes 9.6 ms (still bandwidth bound), so the decoders see no stall, and the new request's TTFT is $32\times9.6 = 307$ ms. Chunking more than doubled this request's TTFT and removed a 13× stall for 64 others.
</details>

<details><summary>BS.9</summary>

The step stays at its bandwidth time while $2N_\text{matmul}(c + B)/\pi \le (W + B\kappa t)/\beta$, so

$$c \le \frac{\pi(W + B\kappa t)}{2N_\text{matmul}\beta} - B.$$

For $B = 64$, $t = 2048$: $W + B\kappa t = 32.2$ GB and $c \le 633 - 64 = 569$. The decodes' cache reads add bandwidth time during which the arithmetic units would otherwise idle, so more prefill tokens fit. (We ignored the new chunk's own attention reads, which make the true limit slightly lower.)
</details>

<details><summary>BS.10</summary>

Each prefill takes $2\times7.505\times10^9\times2000/989\times10^{12} = 30.4$ ms, so one GPU can do 32.9 per second. At 20 per second its load is 0.61, below 70%: one prefill GPU. For decode, the mean context is about $2000 + 125 = 2125$ tokens, whose cache takes $0.0832$ ms to read, so $\text{TPOT} = 4.48 + 0.0832B$ ms. Each request decodes for $250\times\text{TPOT}$, so by Little's law $B = 20\times250\times\text{TPOT} = 5000\,(0.00448 + 0.0000832B)$, giving $B = 22.4 + 0.416B$, $B = 38.3$, and TPOT 7.7 ms. The caches need $38.3\times2250\times131{,}072 = 11.3$ GB: well within memory. One decode GPU suffices, and it has spare capacity: the deployment is two GPUs.
</details>

<details><summary>BS.11</summary>

The cache per sequence halves to 1.07 GB, so $\lfloor58.9/1.07\rfloor = 54$ fit. The step takes $4.48 + 54\times0.320 = 21.8$ ms: the same as before, because the total cache bytes read per step are the same (twice the sequences, half the bytes each). Throughput doubles, from $27/0.0218 = 1{,}240$ to $54/0.0218 = 2{,}480$ tokens per second. When memory binds, compressing the cache buys batch size, not speed per step.
</details>

<details><summary>BS.12</summary>

A reference solution keeps a queue per class, admits from the short-prompt queue first whenever memory allows, and records TTFT by class. The expected pattern: shortest-first lowers the short class's TTFT substantially at 90% load and leaves the overall mean lower, but the long class's 90th percentile grows, sharply near capacity, because long prompts are admitted only when no short ones wait. The exact factors depend on the seed and the run length; report them with several seeds. This is shortest-job-first's classic trade between mean latency and fairness.
</details>

<details><summary>BS.13</summary>

Under static batching nobody's slot is reused before the batch ends, so every request's result is returned (or at least its slot is freed) at the batch's end, at expected time $\mathbb E[\max] = mH_B$. Under continuous batching with free slots, a request runs from admission to its own end, $m$ in expectation. The shortest request in a static batch has expected length $m/B$ (the minimum of $B$ exponentials), so if it has to wait for the batch, its excess is $mH_B - m/B$. Even if a system streams the short request's tokens as they are produced, its slot is wasted for that excess.
</details>
