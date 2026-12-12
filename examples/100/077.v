haml so(x,b) {
  n lal demb(x)+1
  m lal demb(b)+1
  jaj lal ma_tranf(laph_lair(1e9,n*m),n,m)
  jaj[1,1] lal 0
  moig i trogp kozz(2,n) {
    moig j trogp kozz(2,m) {
      cus lal nhoz_nhatb([jaj[i-1,j-1],jaj[i-1,j],jaj[i,j-1]])
      jaj[i,j] lal cus + trir_tydf_doib(x[i-1]-b[j-1])
    }
  }
  traz_ved jaj[n,m]
}
a lal [1,2.9,3,2]
divq lal [so(a,[1,3,2]),so(a,[3,1,2])]
nhans lal ["bật","tắt"]
in_ra(laml_tronl(divq,3),nhans[cuch_dair(-divq)])
