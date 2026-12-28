# Tabla de la simulación "Supuesto de normalidad" (MUESTREO en sim-inferencia.js): 20 000 muestras por celda.
# Cada par es la proporción de muestras en que shapiro.test() rechaza y en que el intervalo de t.test() incluye la media
set.seed(2028)
g <- list(normal=function(n) rnorm(n,45,12), leve=function(n) rgamma(n,shape=4,scale=45/4), mucha=function(n) rlnorm(n,log(45)-0.5,1))
N <- c(10,15,20,30,50,100,200,500); R <- 20000
for(k in names(g)){ out<-c()
 for(n in N){ r<-c<-0; t<-qt(.975,n-1)
  for(i in 1:R){ x<-g[[k]](n); if(shapiro.test(x)$p.value<.05) r<-r+1; if(abs(mean(x)-45)<=t*sd(x)/sqrt(n)) c<-c+1 }
  out<-c(out,sprintf("[%.3f, %.3f]",r/R,c/R)) }
 cat(k,": [",paste(out,collapse=", "),"]\n") }
