def lamp(a, b, marker):
    return min(1, a+b)

for backup in (0, 0.25, 0.5, 1):
    clean = lamp(1, backup, 1)
    corrupt = lamp(0, 0, 0)
    loss = clean-lamp(0,backup,1)
    restore_a = lamp(1,0,0)-corrupt
    restore_b = lamp(0,backup,0)-corrupt
    restore_both = lamp(1,backup,0)-corrupt
    marker_effect = lamp(0,0,1)-corrupt
    print(f"backup={backup:.2f}  ablate A={loss:.2f}  restore A={restore_a:.2f}  "
          f"sum={restore_a+restore_b:.2f}  joint={restore_both:.2f}  marker={marker_effect:.2f}")

# backup=0.00  ablate A=1.00  restore A=1.00  sum=1.00  joint=1.00  marker=0.00
# backup=0.25  ablate A=0.75  restore A=1.00  sum=1.25  joint=1.00  marker=0.00
# backup=0.50  ablate A=0.50  restore A=1.00  sum=1.50  joint=1.00  marker=0.00
# backup=1.00  ablate A=0.00  restore A=1.00  sum=2.00  joint=1.00  marker=0.00
