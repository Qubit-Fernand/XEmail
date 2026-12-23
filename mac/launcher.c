#include <Python.h>
#include <mach-o/dyld.h>
#include <unistd.h>
#include <limits.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>

static void check(PyStatus s) {
    if (PyStatus_Exception(s)) Py_ExitStatusException(s);
}
int main(int argc, char **argv) {
    char raw[PATH_MAX], exe[PATH_MAX], home[PATH_MAX], cert[PATH_MAX], dir[PATH_MAX];
    uint32_t len=sizeof(raw);
    if (_NSGetExecutablePath(raw,&len) || !realpath(raw,exe)) return 1;
    strlcpy(dir,exe,sizeof(dir));
    *strrchr(dir,'/')=0;
    if (chdir(dir) || chdir("../Resources/python") || !getcwd(home,sizeof(home))) return 2;
    snprintf(cert,sizeof(cert),"%s/lib/python3.12/site-packages/certifi/cacert.pem",home);
    setenv("SSL_CERT_FILE",cert,0);
    if (chdir("../app") || !getcwd(dir,sizeof(dir))) return 3;
    PyPreConfig pre;
    PyPreConfig_InitIsolatedConfig(&pre);
    pre.utf8_mode=1;
    check(Py_PreInitialize(&pre));
    PyConfig cfg;
    PyConfig_InitIsolatedConfig(&cfg);
    cfg.write_bytecode=0;
    cfg.parse_argv=1;
    cfg.install_signal_handlers=1;
    check(PyConfig_SetBytesString(&cfg, &cfg.home, home));
    check(PyConfig_SetBytesString(&cfg, &cfg.program_name, exe));
    check(PyConfig_SetBytesString(&cfg, &cfg.executable, exe));
    // Only restart the desktop or its bundled backend via the same executable.
    if (argc>=3 && !strcmp(argv[1],"-m") &&
        (!strcmp(argv[2],"desktop") || !strcmp(argv[2],"uvicorn"))) {
        check(PyConfig_SetBytesArgv(&cfg,argc,argv));
    } else {
        char *args[]={exe,"-m","desktop",NULL};
        check(PyConfig_SetBytesArgv(&cfg,3,args));
    }
    check(Py_InitializeFromConfig(&cfg));
    PyConfig_Clear(&cfg);
    PyObject *here=PyUnicode_DecodeFSDefault(dir);
    if (!here || PyList_Insert(PySys_GetObject("path"),0,here)<0) return 4;
    Py_DECREF(here);
    return Py_RunMain();
}
