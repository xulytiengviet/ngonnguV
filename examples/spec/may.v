haml cogf_motf(chujg @ chuw) @ chuw {
  traij lal takj(chujg,"")
  civq_tra(demb(traij)>0 val tatb_caz(thusf(traij,["0","1"])))
  faiz lal []
  nhox lal dugj
  ki (nhox) {
    neub (demb(traij)==0) {
      traij lal ["1"]
      zugk
    }
    oy lal cujb(traij,1)
    traij lal daud(traij,-1)
    neub (oy=="1") {
      faiz lal zays(faiz,"0")
    } kac {
      traij lal zays(traij,"1")
      nhox lal sai
    }
  }
  ki (demb(faiz)>0) {
    traij lal zays(traij,cujb(faiz,1))
    faiz lal daud(faiz,-1)
  }
  traz_ved gep(traij,"")
}
in_ra(cogf_motf(zuw_liwf("1011")))
