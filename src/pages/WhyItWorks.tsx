import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';

export function WhyItWorks() {
    return (
        <div className="flex-1 container mx-auto px-4 py-12 flex flex-col items-center gap-8 max-w-4xl">
            <div className="w-full flex justify-start">
                <Link to="/">
                    <Button variant="ghost" className="gap-2 text-foreground/60 hover:text-primary">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Button>
                </Link>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-6"
            >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/50 text-sm font-medium text-primary shadow-[0_0_10px_rgba(255,0,255,0.3)]">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span>Por que funciona?</span>
                </div>

                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                    A Sabedoria da <span className="text-primary italic drop-shadow-[0_0_15px_rgba(255,0,255,0.8)]">Multidão</span>
                </h1>

                <p className="text-xl text-foreground/70 font-light max-w-2xl mx-auto">
                    Utilizar um processo de crowdsourcing para identificar se um conteúdo foi ou não produzido por IA é justificável porque combina, em larga escala, a sensibilidade humana a nuances com a diversidade de perspectivas, aumentando a precisão dessa avaliação.
                </p>
            </motion.div>

            <div className="grid gap-8 md:grid-cols-2 pt-8">
                <Section
                    title="Limitações dos detectores automáticos"
                    content="Detectores automáticos de texto ou imagem de IA têm avançado, mas ainda apresentam taxas relevantes de falso positivo e falso negativo, o que os torna pouco confiáveis se usados isoladamente em decisões de alto impacto. Estudos recentes apontam que a detecção de conteúdo gerado por IA tende a ser uma “corrida armamentista” entre modelos geradores e detectores, o que faz a performance dessas ferramentas oscilar com o tempo."
                    delay={0.1}
                />

                <Section
                    title="Força da avaliação humana"
                    content="Pesquisas mostram que humanos conseguem perceber sinais sutis de artificialidade, como precisão mecânica demais, falta de voz autoral e padrões de repetição que muitas vezes escapam a detectores automáticos. Em experimentos com usuários comuns, uma parcela significativa consegue distinguir textos gerados por IA de textos humanos melhor do que o acaso, indicando que há “pistas” cognitivas e estilísticas que pessoas captam intuitivamente."
                    delay={0.2}
                />

                <Section
                    title="Por que envolver muitas pessoas"
                    content="Ao coletar julgamentos de muitas pessoas diferentes sobre o mesmo conteúdo, erros individuais tendem a se compensar, aproximando o resultado final da decisão mais provável correta, fenômeno conhecido como “sabedoria da multidão”. Em vez de depender de um único avaliador ou de um algoritmo opaco, o crowdsourcing agrega múltiplas leituras, contextos culturais e níveis de familiaridade com IA, reduzindo vieses e aumentando a robustez da classificação."
                    delay={0.3}
                />

                <Section
                    title="Integração entre multidão e tecnologia"
                    content="Um sistema que combina detectores automáticos com a avaliação coletiva pode usar o algoritmo como filtro inicial e, em seguida, submeter casos ambíguos a uma multidão de avaliadores. Essa integração permite escalar a análise mantendo critérios de qualidade: o modelo aponta suspeitas com base em padrões estatísticos, enquanto o crowdsourcing decide em última instância nos casos em que há maior risco de erro ou impacto."
                    delay={0.4}
                />
            </div>

            <div className="w-full">
                <Section
                    title="Adequação ao contexto educacional e ético"
                    content="Em contextos como educação, ciência ou comunicação pública, a classificação de um conteúdo como “feito por IA” envolve consequências éticas, acadêmicas ou profissionais relevantes, o que exige transparência e participação humana no processo de decisão. O uso de crowdsourcing torna o critério de identificação mais democrático, auditável e alinhado a princípios de justiça, pois distribui a responsabilidade do julgamento entre muitos participantes e não apenas em um software proprietário."
                    delay={0.5}
                    width="full"
                />
            </div>

        </div>
    );
}

function Section({ title, content, delay, width }: { title: string, content: string, delay: number, width?: 'full' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className={`bg-card p-6 rounded-2xl border border-primary/20 shadow-[0_0_15px_rgba(255,0,255,0.05)] hover:shadow-[0_0_20px_rgba(255,0,255,0.1)] transition-all ${width === 'full' ? 'md:col-span-2' : ''}`}
        >
            <h3 className="text-xl font-bold text-primary mb-3">{title}</h3>
            <p className="text-foreground/80 leading-relaxed">{content}</p>
        </motion.div>
    )
}
