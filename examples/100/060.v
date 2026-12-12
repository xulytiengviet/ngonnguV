a lal ["PER","PER","O","O","PER","O","O","PER"]
b lal ["PER","O","O","O","PER","PER","O","PER"]
p lal trugp_bihl(a == b)
e lal 0
moig lojr trogp rizy(zays(a,b)) {
  e lal e + trugp_bihl(a==lojr)*trugp_bihl(b==lojr)
}
in_ra(p, e)
neub (e < 1) { in_ra((p-e)/(1-e)) }
