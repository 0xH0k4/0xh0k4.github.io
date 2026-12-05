// Bit layouts for <RegDecode>. Sources: Intel SDM Vol. 3A (2.5 Control Registers, 2.2.1 EFER,
// 3.4.3 EFLAGS) and the AMD APM Vol. 2 for the AMD-only EFER bits.
// `bit` is a single bit or an inclusive [high, low] range.

export interface RegField {
  bit: number | [number, number];
  name: string;
  desc: string;
  /** Always reads as 1 (EFLAGS bit 1). */
  fixed?: boolean;
}

export interface RegDef {
  name: string;
  width: 32 | 64;
  fields: RegField[];
  note?: string;
}

export const REGISTERS: Record<string, RegDef> = {
  cr0: {
    name: 'CR0',
    width: 64,
    fields: [
      { bit: 0, name: 'PE', desc: 'Protected mode enabled' },
      { bit: 1, name: 'MP', desc: 'Monitor coprocessor: WAIT/FWAIT honor TS' },
      { bit: 2, name: 'EM', desc: 'x87 emulation: FPU instructions raise #NM' },
      { bit: 3, name: 'TS', desc: 'Task switched: used for lazy FPU state saving' },
      { bit: 4, name: 'ET', desc: 'Extension type, always 1 on modern CPUs' },
      { bit: 5, name: 'NE', desc: 'Native x87 error reporting (#MF)' },
      { bit: 16, name: 'WP', desc: 'Write protect: ring 0 cannot write read-only pages' },
      { bit: 18, name: 'AM', desc: 'Alignment mask: lets EFLAGS.AC enable alignment checks in ring 3' },
      { bit: 29, name: 'NW', desc: 'Not write-through' },
      { bit: 30, name: 'CD', desc: 'Cache disable' },
      { bit: 31, name: 'PG', desc: 'Paging enabled' },
    ],
  },
  cr4: {
    name: 'CR4',
    width: 64,
    fields: [
      { bit: 0, name: 'VME', desc: 'Virtual-8086 mode extensions' },
      { bit: 1, name: 'PVI', desc: 'Protected-mode virtual interrupts' },
      { bit: 2, name: 'TSD', desc: 'RDTSC restricted to ring 0' },
      { bit: 3, name: 'DE', desc: 'Debugging extensions' },
      { bit: 4, name: 'PSE', desc: 'Page size extensions (4 MiB pages in 32-bit paging)' },
      { bit: 5, name: 'PAE', desc: 'Physical address extension, required for long mode' },
      { bit: 6, name: 'MCE', desc: 'Machine-check exception enabled' },
      { bit: 7, name: 'PGE', desc: 'Global pages: kept in the TLB across CR3 writes' },
      { bit: 8, name: 'PCE', desc: 'RDPMC allowed outside ring 0' },
      { bit: 9, name: 'OSFXSR', desc: 'OS supports FXSAVE/FXRSTOR (SSE enabled)' },
      { bit: 10, name: 'OSXMMEXCPT', desc: 'OS handles SIMD floating-point exceptions (#XM)' },
      { bit: 11, name: 'UMIP', desc: 'User-mode instruction prevention: SGDT, SIDT, SLDT, SMSW, STR fault in ring 3' },
      { bit: 12, name: 'LA57', desc: '5-level paging (57-bit linear addresses)' },
      { bit: 13, name: 'VMXE', desc: 'VMX enabled (Intel VT-x)' },
      { bit: 14, name: 'SMXE', desc: 'SMX enabled (Intel TXT)' },
      { bit: 16, name: 'FSGSBASE', desc: 'RDFSBASE, WRFSBASE, RDGSBASE, WRGSBASE allowed' },
      { bit: 17, name: 'PCIDE', desc: 'Process-context identifiers' },
      { bit: 18, name: 'OSXSAVE', desc: 'XSAVE and extended processor states enabled' },
      { bit: 19, name: 'KL', desc: 'Key Locker enabled' },
      { bit: 20, name: 'SMEP', desc: 'Supervisor-mode execution prevention: ring 0 cannot run user pages' },
      { bit: 21, name: 'SMAP', desc: 'Supervisor-mode access prevention: ring 0 cannot touch user pages unless EFLAGS.AC is set' },
      { bit: 22, name: 'PKE', desc: 'Protection keys for user-mode pages' },
      { bit: 23, name: 'CET', desc: 'Control-flow enforcement technology' },
      { bit: 24, name: 'PKS', desc: 'Protection keys for supervisor-mode pages' },
      { bit: 25, name: 'UINTR', desc: 'User interrupts enabled' },
    ],
  },
  rflags: {
    name: 'RFLAGS',
    width: 64,
    fields: [
      { bit: 0, name: 'CF', desc: 'Carry' },
      { bit: 1, name: '1', desc: 'Reserved, always 1', fixed: true },
      { bit: 2, name: 'PF', desc: 'Parity: low byte of the result has an even number of set bits' },
      { bit: 4, name: 'AF', desc: 'Auxiliary carry (BCD)' },
      { bit: 6, name: 'ZF', desc: 'Zero' },
      { bit: 7, name: 'SF', desc: 'Sign' },
      { bit: 8, name: 'TF', desc: 'Trap: single-step' },
      { bit: 9, name: 'IF', desc: 'Maskable interrupts enabled' },
      { bit: 10, name: 'DF', desc: 'Direction: string instructions count down' },
      { bit: 11, name: 'OF', desc: 'Signed overflow' },
      { bit: [13, 12], name: 'IOPL', desc: 'I/O privilege level' },
      { bit: 14, name: 'NT', desc: 'Nested task' },
      { bit: 16, name: 'RF', desc: 'Resume: skip the instruction breakpoint once' },
      { bit: 17, name: 'VM', desc: 'Virtual-8086 mode' },
      { bit: 18, name: 'AC', desc: 'Alignment check in ring 3; with SMAP, ring 0 may access user pages (STAC/CLAC)' },
      { bit: 19, name: 'VIF', desc: 'Virtual interrupt flag' },
      { bit: 20, name: 'VIP', desc: 'Virtual interrupt pending' },
      { bit: 21, name: 'ID', desc: 'CPUID supported (the bit can be toggled)' },
    ],
  },
  efer: {
    name: 'IA32_EFER',
    width: 64,
    note: 'MSR 0xC0000080',
    fields: [
      { bit: 0, name: 'SCE', desc: 'SYSCALL/SYSRET enabled' },
      { bit: 8, name: 'LME', desc: 'Long mode enable' },
      { bit: 10, name: 'LMA', desc: 'Long mode active (set by the CPU)' },
      { bit: 11, name: 'NXE', desc: 'No-execute bit honored in page tables' },
      { bit: 12, name: 'SVME', desc: 'AMD only: SVM (AMD-V) enabled' },
      { bit: 14, name: 'FFXSR', desc: 'AMD only: fast FXSAVE/FXRSTOR' },
      { bit: 15, name: 'TCE', desc: 'AMD only: translation cache extension' },
    ],
  },
};
REGISTERS.eflags = { ...REGISTERS.rflags, name: 'EFLAGS', width: 32 };
