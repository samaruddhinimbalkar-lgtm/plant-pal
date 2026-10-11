cmake_minimum_required(VERSION 3.16)
project(PlantWateringBackend CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Header-only libraries: cpp-httplib (HTTP server) and nlohmann/json (JSON).
include(FetchContent)
FetchContent_Declare(httplib URL https://raw.githubusercontent.com/yhirose/cpp-httplib/v0.18.3/httplib.h DOWNLOAD_NO_EXTRACT TRUE)
FetchContent_Declare(json URL https://github.com/nlohmann/json/releases/download/v3.11.3/json.hpp DOWNLOAD_NO_EXTRACT TRUE)
FetchContent_MakeAvailable(httplib json)
find_package(Threads REQUIRED)

add_library(core src/timer.cpp src/dsa.cpp src/storage.cpp)
target_include_directories(core PUBLIC include ${httplib_SOURCE_DIR} ${json_SOURCE_DIR})

add_executable(server src/main.cpp)
target_link_libraries(server PRIVATE core Threads::Threads)

enable_testing()
add_executable(tests tests/test_dsa.cpp)
target_link_libraries(tests PRIVATE core)
add_test(NAME dsa_tests COMMAND tests)
