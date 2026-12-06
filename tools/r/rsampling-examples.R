# Produces every piece of R output quoted on screen in the RSampling
# composition (src/rsampling). Run with: Rscript tools/r/rsampling-examples.R
#
# The seeds are not part of the lesson and are never shown. They exist so the
# numbers in the video can be reproduced and checked. R 4.3.3, default RNG.
options(width = 80)

cat("## seq, both calls\n")
print(seq(from = 1, to = 10, by = 1))
print(seq(from = 1, to = 20, by = 5))

cat("## sample with prob: seed 1 (three 10s), 3 (one), 6 (four), 10 (none)\n")
for (s in c(1, 3, 6, 10)) {
  set.seed(s)
  print(sample(x = c(10, 100), size = 10, replace = TRUE, prob = c(0.2, 0.8)))
}

cat("## chance of ten 100s in a row, and of exactly two 10s\n")
print(0.8^10)
print(dbinom(2, size = 10, prob = 0.2))

cat("## relative frequency of 100 as the sample grows: seed 1, 10000 draws\n")
set.seed(1)
r <- sample(x = c(10, 100), size = 10000, replace = TRUE, prob = c(0.2, 0.8))
p <- cumsum(r == 100) / seq_along(r)
n <- unique(round(10^seq(0, 4, length.out = 220)))
cat(sprintf("[%d,%.4f]", n, p[n]), sep = ",")
cat("\n")

cat("## without replacement, more draws than elements\n")
print(tryCatch(
  sample(x = c(10, 100), size = 10, replace = FALSE),
  error = function(e) e
))

cat("## no prob: seed 1\n")
set.seed(1)
print(sample(x = c(10, 100), size = 10, replace = TRUE))

cat("## text values: seed 1\n")
set.seed(1)
choices <- c("A", "B")
print(sample(x = choices, size = 10, replace = TRUE))

cat("## rnorm: seed 1 and seed 2\n")
set.seed(1)
x <- rnorm(n = 100, mean = 0, sd = 1)
print(mean(x)); print(sd(x))
cat(sprintf("%.4f", x), sep = ",")
cat("\n")
set.seed(2)
x <- rnorm(n = 100, mean = 0, sd = 1)
print(mean(x))
cat(sprintf("%.4f", x), sep = ",")
cat("\n")

cat("## runif: seed 5656100, chosen because the draw holds 12.41 and 53.19,\n")
cat("## the two values the narrator reads out\n")
set.seed(5656100)
print(runif(n = 10, min = 1, max = 100))
