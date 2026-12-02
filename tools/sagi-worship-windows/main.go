// SAGI WORSHIP for Windows.
//
// Opens the SAGI WORSHIP web app (https://sagi-worship.vercel.app/) in its
// own app window, without tabs or an address bar, using Microsoft Edge's app
// mode. Edge comes with Windows 10 and 11; Google Chrome is used if Edge is
// missing. With neither, the site opens in the default browser.
//
// Build with ./build.sh, which makes assets/apps/SAGI-WORSHIP.exe.
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

const appURL = "https://sagi-worship.vercel.app/"

func main() {
	if browser := findBrowser(); browser != "" {
		if exec.Command(browser, "--app="+appURL).Start() == nil {
			return
		}
	}
	openInDefaultBrowser(appURL)
}

// findBrowser returns the full path of Edge, or else Chrome, or "" if neither is installed.
func findBrowser() string {
	candidates := []struct{ exe, folder string }{
		{"msedge.exe", `Microsoft\Edge\Application`},
		{"chrome.exe", `Google\Chrome\Application`},
	}
	for _, c := range candidates {
		if path := registeredAppPath(c.exe); fileExists(path) {
			return path
		}
		for _, root := range []string{"ProgramFiles(x86)", "ProgramFiles", "LocalAppData"} {
			if base := os.Getenv(root); base != "" {
				if path := filepath.Join(base, c.folder, c.exe); fileExists(path) {
					return path
				}
			}
		}
	}
	return ""
}

func fileExists(path string) bool {
	if path == "" {
		return false
	}
	info, err := os.Stat(path)
	return err == nil && !info.IsDir()
}

// registeredAppPath reads where Windows has registered a program
// (the "App Paths" key that installers fill in).
func registeredAppPath(exe string) string {
	subkey, _ := syscall.UTF16PtrFromString(`SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\` + exe)
	for _, root := range []syscall.Handle{syscall.HKEY_CURRENT_USER, syscall.HKEY_LOCAL_MACHINE} {
		var key syscall.Handle
		if syscall.RegOpenKeyEx(root, subkey, 0, syscall.KEY_READ, &key) != nil {
			continue
		}
		buf := make([]uint16, syscall.MAX_PATH)
		size := uint32(len(buf) * 2)
		var valueType uint32
		err := syscall.RegQueryValueEx(key, nil, nil, &valueType, (*byte)(unsafe.Pointer(&buf[0])), &size)
		syscall.RegCloseKey(key)
		if err == nil && valueType == syscall.REG_SZ {
			return syscall.UTF16ToString(buf)
		}
	}
	return ""
}

func openInDefaultBrowser(url string) {
	shellExecute := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
	verb, _ := syscall.UTF16PtrFromString("open")
	target, _ := syscall.UTF16PtrFromString(url)
	const showNormal = 1
	shellExecute.Call(0, uintptr(unsafe.Pointer(verb)), uintptr(unsafe.Pointer(target)), 0, 0, showNormal)
}
