def quantise(value, steps):
    residual = value
    reconstruction = 0
    for size in steps:
        book = [0, -size, size]
        choice = min(book, key=lambda x: abs(residual - x))
        residual -= choice
        reconstruction += choice
        print(f"step {size:.3f}: index {book.index(choice)}, "
              f"sum {reconstruction:.3f}, residual {residual:.3f}")

quantise(0.73, [0.50, 0.25, 0.125])

# step 0.500: index 2, sum 0.500, residual 0.230
# step 0.250: index 2, sum 0.750, residual -0.020
# step 0.125: index 0, sum 0.750, residual -0.020
