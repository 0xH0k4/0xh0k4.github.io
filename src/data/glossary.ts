// Glossary used by <Term> in posts and by /glossary/.
// `slug` defaults to the slugified term. `aka` lets <Term>other spelling</Term> resolve too.
export interface GlossaryEntry {
  term: string;
  slug?: string;
  expansion?: string;
  short: string;
  aka?: string[];
  see?: string[];
}

export const GLOSSARY: GlossaryEntry[] = [
  { term: 'ASLR', expansion: 'Address Space Layout Randomization', short: 'Loads images, stacks and heaps at random base addresses, so an attacker cannot hard-code addresses.', see: ['kaslr'] },
  { term: 'CPL', expansion: 'Current Privilege Level', short: 'The ring the CPU is executing in, held in the low two bits of the CS selector. 0 is the kernel, 3 is user mode.', see: ['syscall'] },
  { term: 'DEP', expansion: 'Data Execution Prevention', short: 'Marks data pages such as the stack and heap as non-executable, using the NX bit in the page tables.', aka: ['NX', 'NX bit'], see: ['rop'] },
  { term: 'EAT', expansion: 'Export Address Table', short: 'The table in a PE image that lists the functions a module exports and their RVAs.', see: ['iat', 'rva'] },
  { term: 'Gadget', short: 'A short instruction sequence already in memory that ends in ret (or an indirect jump), used as a building block in ROP.', aka: ['gadgets'], see: ['rop'] },
  { term: 'GDT', expansion: 'Global Descriptor Table', short: 'The table of segment descriptors the kernel builds at boot. A selector such as CS = 0x33 holds an index into it, a table bit and a privilege level.', see: ['cpl'] },
  { term: 'IAT', expansion: 'Import Address Table', short: 'The table the Windows loader fills with the addresses of the functions a module imports.', see: ['eat', 'pe'] },
  { term: 'IRQL', expansion: 'Interrupt Request Level', short: 'The Windows kernel priority level that decides which interrupts can preempt running code. Many kernel APIs must be called at PASSIVE_LEVEL.' },
  { term: 'KASLR', expansion: 'Kernel ASLR', short: 'ASLR applied to the kernel image and its drivers.', see: ['aslr'] },
  { term: 'MSR', expansion: 'Model-Specific Register', short: 'CPU configuration registers read and written with rdmsr and wrmsr in ring 0, for example IA32_LSTAR.', aka: ['MSRs'] },
  { term: 'OEP', expansion: 'Original Entry Point', short: 'The real entry point of a packed program, reached once the unpacking stub has finished.', see: ['pe'] },
  { term: 'PE', expansion: 'Portable Executable', short: 'The file format of Windows executables, DLLs and drivers.', aka: ['PE file', 'PE32+'], see: ['rva', 'iat'] },
  { term: 'PEB', expansion: 'Process Environment Block', short: 'A user-mode structure with per-process data such as the image base and the list of loaded modules.', see: ['teb'] },
  { term: 'ROP', expansion: 'Return-Oriented Programming', short: 'Chaining gadgets that end in ret to run attacker-chosen logic without injecting new code.', see: ['gadget', 'dep'] },
  { term: 'RVA', expansion: 'Relative Virtual Address', short: 'An address relative to the base a module is loaded at. Address = image base + RVA.', aka: ['RVAs'], see: ['pe'] },
  { term: 'SMAP', expansion: 'Supervisor Mode Access Prevention', short: 'CR4 bit 21. Ring 0 faults when it reads or writes user pages, unless EFLAGS.AC is set with stac.', see: ['smep'] },
  { term: 'SMEP', expansion: 'Supervisor Mode Execution Prevention', short: 'CR4 bit 20. Ring 0 faults when it fetches instructions from user pages.', see: ['smap'] },
  { term: 'Stack canary', short: 'A secret value placed between local buffers and the saved return address, checked before returning to catch overwrites. MSVC calls it the /GS cookie.', aka: ['canary', 'stack cookie', 'GS cookie'] },
  { term: 'stdcall', short: 'The calling convention of the 32-bit Windows API and the 32-bit ntdll: arguments go on the stack right to left, and the called function removes them with ret n.' },
  { term: 'Syscall', short: 'How user code asks the kernel for a service. On x86-64 the syscall instruction switches to ring 0 at the address in IA32_LSTAR.', aka: ['syscalls', 'system call'], see: ['cpl', 'msr'] },
  { term: 'TEB', expansion: 'Thread Environment Block', short: 'A per-thread user-mode structure. On x64 Windows the GS segment points to it, and gs:[0x60] holds the PEB address.', see: ['peb'] },
  { term: 'WoW64', expansion: 'Windows 32-bit on Windows 64-bit', short: 'The layer that runs 32-bit programs on 64-bit Windows: 32-bit system DLLs from SysWOW64, plus the 64-bit wow64.dll, wow64win.dll and wow64cpu.dll that carry their system calls into 64-bit mode.', aka: ['WOW64'], see: ['syscall'] },
];
