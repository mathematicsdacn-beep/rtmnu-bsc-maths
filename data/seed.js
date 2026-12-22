const initialCourses = [
  {
    id: "bmt2dsc02t",
    code: "BMT2DSC02T",
    semester: "Sem 2",
    scheme: "NEP-2020 (3-2-1 Pattern)",
    category: "DSC (Core)",
    credits: 2,
    title: "Differential & Integral Calculus",
    subtitle: "Master limits, continuity, differentiability, definite integrals, and applications for RTMNU BSc Sem 2.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["RTMNU BSc Sem 2 Maths", "Differential Calculus", "Integral Calculus", "BMT2DSC02T", "3-2-1 Pattern"],
    units: [
      {
        id: "u1",
        title: "Unit I: Limits, Continuity & Differentiability",
        lessons: [
          {
            id: "l1",
            title: "Epsilon-Delta Definition of Limit & Continuity",
            duration: "18 min",
            videoUrl: "",
            notes: "A function f(x) has limit L as x -> a if for every epsilon > 0 there exists delta > 0 such that 0 < |x - a| < delta implies |f(x) - L| < epsilon. Continuity at a requires lim(x->a) f(x) = f(a).",
            quiz: [
              {
                q: "For f(x) to be continuous at x = a, which condition must hold?",
                options: ["f(a) is defined", "lim(x->a) f(x) exists", "lim(x->a) f(x) = f(a)", "All of the above"],
                answer: 3
              }
            ]
          },
          {
            id: "l2",
            title: "Mean Value Theorems (Rolle's & Lagrange's)",
            duration: "22 min",
            videoUrl: "",
            notes: "Rolle's Theorem: If f is continuous on [a,b], differentiable on (a,b), and f(a)=f(b), then there exists c in (a,b) such that f'(c) = 0. Lagrange's MVT generalizes this: f'(c) = (f(b)-f(a))/(b-a).",
            quiz: [
              {
                q: "Rolle's Theorem guarantees at least one c in (a,b) where:",
                options: ["f(c) = 0", "f'(c) = 0", "f''(c) = 0", "f(c) = f(a)"],
                answer: 1
              }
            ]
          }
        ]
      },
      {
        id: "u2",
        title: "Unit II: Successive Differentiation & Expansions",
        lessons: [
          {
            id: "l3",
            title: "Leibnitz Theorem for nth Derivative",
            duration: "20 min",
            videoUrl: "",
            notes: "Leibnitz's rule gives the nth derivative of a product u(x)v(x): (uv)_n = sum_{r=0}^n C(n,r) u_{n-r} v_r.",
            quiz: []
          }
        ]
      }
    ]
  },
  {
    id: "bmt2sec02p",
    code: "BMT2SEC02P",
    semester: "Sem 2",
    scheme: "NEP-2020 (3-2-1 Pattern)",
    category: "SEC (Practical)",
    credits: 2,
    title: "Financial Mathematics",
    subtitle: "Practical applications of interest, annuities, present value, and financial modeling for BSc Sem 2.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["Financial Mathematics", "BMT2SEC02P", "RTMNU Sem 2 SEC", "Annuities", "Compound Interest"],
    units: [
      {
        id: "u1",
        title: "Unit I: Time Value of Money & Annuities",
        lessons: [
          {
            id: "l1",
            title: "Simple vs Compound Interest & Effective Rate",
            duration: "15 min",
            videoUrl: "",
            notes: "Compound Amount A = P(1 + r/n)^(nt). Effective annual rate (EAR) = (1 + r/n)^n - 1.",
            quiz: [
              {
                q: "If interest is compounded quarterly, n equals:",
                options: ["2", "4", "12", "365"],
                answer: 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "bmt4t07",
    code: "BMT4T07",
    semester: "Sem 4",
    scheme: "NEP-2020",
    category: "DSC (Core)",
    credits: 2,
    title: "Mathematical Methods (Laplace & Fourier)",
    subtitle: "Complete RTMNU BSc Sem 4 course on Laplace Transforms, Inverse Laplace, Fourier Series, and Fourier Transforms.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT4T07", "Mathematical Methods", "Laplace Transform", "Fourier Series", "RTMNU Sem 4 Maths"],
    units: [
      {
        id: "u1",
        title: "Unit I: Laplace Transforms & Convolution",
        lessons: [
          {
            id: "l1",
            title: "Laplace Transform of Standard & Periodic Functions",
            duration: "25 min",
            videoUrl: "",
            notes: "L{f(t)} = integral_0^inf e^(-st) f(t) dt. Key transforms: L{1} = 1/s, L{t^n} = n!/s^(n+1), L{e^(at)} = 1/(s-a). For periodic function with period T: L{f(t)} = (1/(1 - e^(-sT))) * integral_0^T e^(-st) f(t) dt.",
            quiz: [
              {
                q: "What is the Laplace transform of e^(3t)?",
                options: ["1/(s+3)", "1/(s-3)", "3/(s-3)", "s/(s-3)"],
                answer: 1
              }
            ]
          },
          {
            id: "l2",
            title: "Solving ODEs using Laplace Transform",
            duration: "28 min",
            videoUrl: "",
            notes: "Using L{y'(t)} = sY(s) - y(0) and L{y''(t)} = s^2 Y(s) - s y(0) - y'(0), linear differential equations with constant coefficients convert into algebraic equations in s.",
            quiz: []
          }
        ]
      },
      {
        id: "u2",
        title: "Unit II: Fourier Series & Half-Range Expansions",
        lessons: [
          {
            id: "l3",
            title: "Fourier Series for Period 2pi and 2L",
            duration: "24 min",
            videoUrl: "",
            notes: "f(x) = a0/2 + sum_{n=1}^inf (a_n cos(nx) + b_n sin(nx)). Even functions have b_n = 0; odd functions have a0 = a_n = 0.",
            quiz: [
              {
                q: "In the Fourier series of an odd function on [-pi, pi], which coefficients are zero?",
                options: ["Only b_n", "a0 and a_n", "Only a0", "None"],
                answer: 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "bmt4t08",
    code: "BMT4T08",
    semester: "Sem 4",
    scheme: "NEP-2020",
    category: "DSC (Core)",
    credits: 2,
    title: "Sequence and Series",
    subtitle: "Rigorous study of convergent sequences, Cauchy sequences, p-series, ratio & root tests, and Leibnitz test.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT4T08", "Sequence and Series", "Cauchy Sequence", "D'Alembert Ratio Test", "RTMNU Sem 4"],
    units: [
      {
        id: "u1",
        title: "Unit I & II: Sequences, Monotone & Cauchy Sequences",
        lessons: [
          {
            id: "l1",
            title: "Limit of a Sequence & Sandwich Theorem",
            duration: "20 min",
            videoUrl: "",
            notes: "A sequence {a_n} converges to L if for every epsilon > 0, there exists m such that |a_n - L| < epsilon for all n >= m. Every convergent sequence is bounded.",
            quiz: [
              {
                q: "Every Cauchy sequence of real numbers is:",
                options: ["Divergent", "Unbounded", "Convergent", "Oscillating"],
                answer: 2
              }
            ]
          }
        ]
      },
      {
        id: "u2",
        title: "Unit III & IV: Infinite Series & Convergence Tests",
        lessons: [
          {
            id: "l2",
            title: "p-Series, Ratio Test, Root Test & Leibnitz Test",
            duration: "26 min",
            videoUrl: "",
            notes: "The p-series sum(1/n^p) converges iff p > 1. D'Alembert's Ratio Test: if lim |a_{n+1}/a_n| = L < 1, series converges; L > 1, diverges. Leibnitz test checks alternating series.",
            quiz: [
              {
                q: "The harmonic series sum(1/n) is:",
                options: ["Convergent", "Divergent", "Conditionally convergent", "Bounded"],
                answer: 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "bmt6t13",
    code: "BMT6T13",
    semester: "Sem 6",
    scheme: "NEP-2020",
    category: "DSC (Core)",
    credits: 2,
    title: "Complex Analysis",
    subtitle: "Analytic functions, Cauchy-Riemann equations, complex integration, Cauchy's theorem, and residue calculus.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT6T13", "Complex Analysis", "Cauchy-Riemann", "RTMNU Sem 6 Maths", "Residue Theorem"],
    units: [
      {
        id: "u1",
        title: "Unit I: Analytic Functions & Cauchy-Riemann Equations",
        lessons: [
          {
            id: "l1",
            title: "Analyticity, Harmonic Functions & C-R Equations",
            duration: "24 min",
            videoUrl: "",
            notes: "For f(z) = u(x,y) + i v(x,y) to be analytic, u_x = v_y and u_y = -v_x (Cauchy-Riemann equations) must hold with continuous partial derivatives.",
            quiz: [
              {
                q: "Which of the following is the Cauchy-Riemann equation?",
                options: ["u_x = v_y, u_y = v_x", "u_x = v_y, u_y = -v_x", "u_x = -v_y, u_y = v_x", "u_x + v_y = 0"],
                answer: 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "bmt6t14",
    code: "BMT6T14",
    semester: "Sem 6",
    scheme: "NEP-2020",
    category: "DSC (Core)",
    credits: 2,
    title: "Linear Algebra",
    subtitle: "Vector spaces, linear transformations, rank-nullity theorem, eigenvalues, eigenvectors, and inner product spaces.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT6T14", "Linear Algebra", "Vector Spaces", "Rank Nullity", "RTMNU Sem 6"],
    units: [
      {
        id: "u1",
        title: "Unit I: Vector Spaces, Basis & Dimension",
        lessons: [
          {
            id: "l1",
            title: "Subspaces, Linear Independence & Rank-Nullity",
            duration: "25 min",
            videoUrl: "",
            notes: "Rank-Nullity Theorem: For a linear transformation T: V -> W where V is finite-dimensional, dim(V) = rank(T) + nullity(T).",
            quiz: [
              {
                q: "If T: R^5 -> R^3 is a linear map with nullity(T) = 2, what is rank(T)?",
                options: ["2", "3", "5", "1"],
                answer: 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "bmt6t15",
    code: "BMT6T15",
    semester: "Sem 6",
    scheme: "NEP-2020",
    category: "DSC (Core)",
    credits: 2,
    title: "Special Theory of Relativity",
    subtitle: "Lorentz transformations, time dilation, length contraction, relativistic mechanics, and 4-vectors.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT6T15", "Special Theory of Relativity", "Lorentz Transformation", "RTMNU Sem 6"],
    units: [
      {
        id: "u1",
        title: "Unit I: Postulates & Lorentz Transformations",
        lessons: [
          {
            id: "l1",
            title: "Galilean vs Lorentz Transformations",
            duration: "22 min",
            videoUrl: "",
            notes: "Einstein's two postulates: (1) Laws of physics are identical in all inertial frames. (2) Speed of light c in vacuum is constant for all observers.",
            quiz: []
          }
        ]
      }
    ]
  },
  {
    id: "bmt2t03-minor",
    code: "BMT2T03",
    semester: "Sem 4 Minor",
    scheme: "Old Course (Minor 3)",
    category: "Minor Mathematics",
    credits: 2,
    title: "Integral Calculus & Ordinary Differential Equations",
    subtitle: "RTMNU BSc Sem 4 Minor Mathematics (Old Course): Reduction formulae, Beta-Gamma functions, and 1st/2nd order ODEs.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT2T03", "Sem 4 Minor Mathematics", "Old Course", "Integral Calculus", "ODE", "RTMNU"],
    units: [
      {
        id: "u1",
        title: "Unit I: Integral Calculus & Reduction Formulae",
        lessons: [
          {
            id: "l1",
            title: "Reduction Formulae & Definite Integrals",
            duration: "22 min",
            videoUrl: "",
            notes: "Reduction formula for $\\int \\sin^n x\\,dx = -\\frac{\\sin^{n-1}x \\cos x}{n} + \\frac{n-1}{n}\\int \\sin^{n-2}x\\,dx$.",
            quiz: []
          }
        ]
      }
    ]
  },
  {
    id: "bmt2t04-minor",
    code: "BMT2T04",
    semester: "Sem 4 Minor",
    scheme: "Old Course (Minor 4)",
    category: "Minor Mathematics",
    credits: 2,
    title: "Vector Analysis",
    subtitle: "RTMNU BSc Sem 4 Minor Mathematics (Old Course): Scalar & vector products, gradient, divergence, curl, Gauss & Stokes theorems.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT2T04", "Vector Analysis", "Sem 4 Minor Mathematics", "Old Course", "RTMNU"],
    units: [
      {
        id: "u1",
        title: "Unit I: Vector Differentiation & Integration",
        lessons: [
          {
            id: "l1",
            title: "Gradient, Divergence & Curl",
            duration: "24 min",
            videoUrl: "",
            notes: "For a scalar field $\\phi$, $\\nabla \\phi = \\hat{i}\\frac{\\partial\\phi}{\\partial x} + \\hat{j}\\frac{\\partial\\phi}{\\partial y} + \\hat{k}\\frac{\\partial\\phi}{\\partial z}$. Divergence is $\\nabla \\cdot \\vec{F}$ and Curl is $\\nabla \\times \\vec{F}$.",
            quiz: []
          }
        ]
      }
    ]
  },
  {
    id: "bmt4t07-minor",
    code: "BMT4T07 (Minor 7)",
    semester: "Sem 6 Minor",
    scheme: "NEP-2020 (Minor 7)",
    category: "Minor Mathematics",
    credits: 2,
    title: "Mathematical Methods (Minor)",
    subtitle: "RTMNU BSc Sem 6 Minor Mathematics: Laplace Transforms, Inverse Laplace, and Fourier Series.",
    instructor: "Faculty of Mathematics, RTMNU",
    isPaid: false,
    price: 0,
    keywords: ["BMT4T07", "Sem 6 Minor Mathematics", "Mathematical Methods", "RTMNU"],
    units: [
      {
        id: "u1",
        title: "Unit I: Laplace Transforms",
        lessons: [
          {
            id: "l1",
            title: "Laplace Transform Basics",
            duration: "20 min",
            videoUrl: "",
            notes: "$$\\mathcal{L}\\{f(t)\\} = \\int_0^\\infty e^{-st} f(t)\\,dt$$",
            quiz: []
          }
        ]
      }
    ]
  }
];

module.exports = { initialCourses };

