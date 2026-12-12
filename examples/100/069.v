tuk lal ["sông","kênh","biển","núi","lạ"]
m lal ma_tranf([1,0.1, 0.9,0.2, 0.7,0.6,
  0.1,1, 0,0],5,2)
n lal cano(togq_hagl(m*m))
divq lal laph_lair(-2,demb(tuk))
moig i trogp vir_trij(n > 0 val tuk != "sông") {
  a lal layb_hagl(m,i) * layb_hagl(m,1)
  divq[i] lal togq(a) / (n[i]*n[1])
}
vir lal daud(thux_tuh(divq,dugj),2)
in_ra(ganx_teny(laml_tronl(divq[vir],5),tuk[vir]))
